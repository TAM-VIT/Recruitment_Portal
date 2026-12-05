import { Router } from "express";
import { prisma } from "../prisma";
import { asyncHandler } from "../middleware/error";
import { requireUser } from "../middleware/auth";
import { SLOT_ACCESS_STAGES, STAGES, bookingVisible, canCancelBooking, visibleStage } from "../utils/stages";
import { applicationState, getConfig } from "../utils/recruitment";
import { DOMAIN_LABELS } from "../utils/domains";

const router = Router();
router.use(...requireUser);

// GET /api/status -> flowchart data, one entry per domain applied to
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = req.user!;
    const config = await getConfig();

    const applications = await prisma.application.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      include: {
        emails: { select: { type: true, status: true } },
        booking: {
          include: { slot: { select: { startTime: true, endTime: true, meetingLink: true } } },
        },
      },
    });

    res.json({
      stages: STAGES,
      formDeadline: config.formDeadline,
      applications: applications.map((app) => {
        const stage = visibleStage(app); // result stays hidden until announced
        const index = STAGES.findIndex((s) => s.key === stage);
        return {
          domain: app.domain,
          label: DOMAIN_LABELS[app.domain],
          stage,
          currentIndex: index === -1 ? null : index, // null if rejected
          rejected: stage === "REJECTED",
          ...applicationState(config, app),
          canChooseSlots: SLOT_ACCESS_STAGES.includes(stage),
          booking: app.booking && bookingVisible(stage) ? { id: app.booking.id, slot: app.booking.slot } : null,
          canCancelBooking: !!app.booking && canCancelBooking(stage),
        };
      }),
    });
  })
);

export default router;