import { Router } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../prisma";
import { HttpError } from "../errors";
import { asyncHandler } from "../middleware/error";
import { requireUser } from "../middleware/auth";
import { bookSlotSchema, calendarQuerySchema, objectId, slotsQuerySchema } from "../utils/validators";
import { assertSlotAccess, getApplication } from "../utils/recruitment";
import { istDateKey, istDayRange, istMonthRange } from "../utils/time";
import { bookingVisible, canCancelBooking, visibleStage } from "../utils/stages";
import { sendBookingConfirmation } from "../utils/bookingEmail";

const router = Router();
router.use(...requireUser);

const MAX_RETRIES = 4;
const CANCEL_CUTOFF_MS = 12 * 60 * 60 * 1000; // no cancelling within 12h of the slot

class RetryError extends Error {}

// GET /api/slots/calendar?domain=TECHNICAL&month=2026-11 -> availability per date
router.get(
  "/calendar",
  asyncHandler(async (req, res) => {
    const q = calendarQuerySchema.parse(req.query);
    assertSlotAccess(await getApplication(req.user!.id, q.domain));

    const [from, to] = istMonthRange(q.month);
    const now = new Date();

    const slots = await prisma.slot.findMany({
      where: { domain: q.domain, startTime: { gte: from > now ? from : now, lt: to } },
      select: { startTime: true, capacity: true, bookedCount: true },
      orderBy: { startTime: "asc" },
    });

    const days = new Map<string, { date: string; totalSlots: number; availableSlots: number }>();
    for (const s of slots) {
      const key = istDateKey(s.startTime);
      const day = days.get(key) ?? { date: key, totalSlots: 0, availableSlots: 0 };
      day.totalSlots++;
      if (s.bookedCount < s.capacity) day.availableSlots++;
      days.set(key, day);
    }
    res.json({ month: q.month, days: [...days.values()] });
  })
);

// GET /api/slots?domain=TECHNICAL&date=2026-11-03 -> slots for the clicked date
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const q = slotsQuerySchema.parse(req.query);
    const app = await getApplication(req.user!.id, q.domain);
    assertSlotAccess(app);

    const [from, to] = istDayRange(q.date);
    const now = new Date();

    const slots = await prisma.slot.findMany({
      where: { domain: q.domain, startTime: { gte: from > now ? from : now, lt: to } },
      orderBy: { startTime: "asc" },
    });
    const mine = await prisma.slotBooking.findUnique({ where: { applicationId: app.id } });

    // meetingLink is NOT returned here: only people who booked the slot see it
    res.json({
      date: q.date,
      slots: slots.map((s) => ({
        id: s.id,
        startTime: s.startTime,
        endTime: s.endTime,
        remaining: Math.max(0, s.capacity - s.bookedCount),
        bookedByMe: mine?.slotId === s.id,
      })),
    });
  })
);

// GET /api/slots/book -> my bookings (with the meeting link)
router.get(
  "/book",
  asyncHandler(async (req, res) => {
    const bookings = await prisma.slotBooking.findMany({
      // see bookingVisible: hidden once a rejection has been announced (not before)
      where: {
        application: {
          userId: req.user!.id,
          NOT: { stage: "REJECTED", emails: { some: { type: "REJECTED", status: "SENT" } } },
        },
      },
      include: { slot: { select: { domain: true, startTime: true, endTime: true, meetingLink: true } } },
      orderBy: { createdAt: "asc" },
    });
    res.json({ bookings });
  })
);

// POST /api/slots/book   body: { slotId } -> book a slot
router.post(
  "/book",
  asyncHandler(async (req, res) => {
    const user = req.user!;
    const { slotId } = bookSlotSchema.parse(req.body);

    const first = await prisma.slot.findUnique({ where: { id: slotId } });
    if (!first) throw new HttpError(404, "Slot not found", "SLOT_NOT_FOUND");

    const app = await getApplication(user.id, first.domain);
    assertSlotAccess(app);

    if (await prisma.slotBooking.findUnique({ where: { applicationId: app.id } })) {
      throw new HttpError(
        409,
        "You already booked a slot for this domain. Cancel it to pick another.",
        "ALREADY_BOOKED"
      );
    }

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      const slot = await prisma.slot.findUnique({ where: { id: slotId } });
      if (!slot) throw new HttpError(404, "Slot not found", "SLOT_NOT_FOUND");
      if (slot.startTime <= new Date()) throw new HttpError(409, "This slot has already started", "SLOT_PAST");
      if (slot.bookedCount >= slot.capacity) throw new HttpError(409, "This slot is full", "SLOT_FULL");

      try {
        const booking = await prisma.$transaction(async (tx) => {
          // only works if nobody else changed bookedCount since we read it
          const updated = await tx.slot.updateMany({
            where: { id: slot.id, bookedCount: slot.bookedCount },
            data: { bookedCount: { increment: 1 } },
          });
          if (updated.count === 0) throw new RetryError();

          const created = await tx.slotBooking.create({
            data: { applicationId: app.id, slotId: slot.id },
          });
          // stage 3 (slot choosing) -> stage 4 (interview)
          await tx.application.updateMany({
            where: { id: app.id, stage: { in: ["SHORTLISTED", "SLOT_CHOOSING"] } },
            data: { stage: "INTERVIEW" },
          });
          return created;
        });
        res.status(201).json({ booking, meetingLink: slot.meetingLink });
        // after replying, so the email never slows down or undoes the booking
        void sendBookingConfirmation(app.id, { name: user.name, email: user.email }, slot);
        return;
      } catch (e) {
        const writeConflict = e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2034";
        if (e instanceof RetryError || writeConflict) continue;
        throw e;
      }
    }
    throw new HttpError(409, "Slot is being booked by others, please try again", "CONTENTION");
  })
);

// DELETE /api/slots/book?bookingId=...  -> cancel a booking
router.delete(
  "/book",
  asyncHandler(async (req, res) => {
    const user = req.user!;
    const { bookingId } = z.object({ bookingId: objectId }).parse(req.query);

    const booking = await prisma.slotBooking.findUnique({
      where: { id: bookingId },
      include: { slot: true, application: { include: { emails: { select: { type: true, status: true } } } } },
    });
    const stage = booking ? visibleStage(booking.application) : undefined;
    if (!booking || booking.application.userId !== user.id || !stage || !bookingVisible(stage)) {
      throw new HttpError(404, "Booking not found", "BOOKING_NOT_FOUND");
    }
    if (!canCancelBooking(stage)) {
      throw new HttpError(409, "Your result is out, so this booking can't be cancelled", "RESULT_OUT");
    }
    if (booking.slot.startTime.getTime() - Date.now() < CANCEL_CUTOFF_MS) {
      throw new HttpError(409, "Too late to cancel this booking", "CANCEL_TOO_LATE");
    }

    await prisma.$transaction(async (tx) => {
      await tx.slotBooking.delete({ where: { id: booking.id } });
      await tx.slot.updateMany({
        where: { id: booking.slotId, bookedCount: { gt: 0 } },
        data: { bookedCount: { decrement: 1 } },
      });
      await tx.application.updateMany({
        where: { id: booking.applicationId, stage: "INTERVIEW" },
        data: { stage: "SLOT_CHOOSING" },
      });
    });
    res.json({ cancelled: true });
  })
);

export default router;