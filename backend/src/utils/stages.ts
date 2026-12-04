import { Stage } from "@prisma/client";

// Flowchart on the status page
export const STAGES = [
  { key: Stage.FORM_FILLING, label: "Form filling", order: 1 },
  { key: Stage.SHORTLISTED, label: "Shortlisted", order: 2 },
  { key: Stage.SLOT_CHOOSING, label: "Slot choosing", order: 3 },
  { key: Stage.INTERVIEW, label: "Interview", order: 4 },
  { key: Stage.SELECTED, label: "Selected", order: 5 },
] as const;

// Slot choosing is only open once the candidate is shortlisted
export const SLOT_ACCESS_STAGES: Stage[] = [Stage.SHORTLISTED, Stage.SLOT_CHOOSING, Stage.INTERVIEW];

// The admin backend can mark a booked candidate SELECTED or REJECTED without removing the booking.
// A rejected candidate never sees that booking or its meeting link, and nobody can cancel once
// the result is out (only INTERVIEW bookings can be cancelled).
export const bookingVisible = (stage: Stage) => stage !== Stage.REJECTED;
export const canCancelBooking = (stage: Stage) => stage === Stage.INTERVIEW;

// Final results (SELECTED / REJECTED after an interview) stay hidden until the admin team announces them,
// so everyone finds out at the same time. "Announced" = the admin portal logged a SENT SELECTED / REJECTED
// record for the application. Round 1 rejections count as announced once their Round 1 result went out.
type WithResultInfo = {
  stage: Stage;
  round1Decision: string | null;
  round1EmailSentAt: Date | null;
  emails: { type: string; status: string }[];
};
export function visibleStage(app: WithResultInfo): Stage {
  if (app.stage !== Stage.SELECTED && app.stage !== Stage.REJECTED) return app.stage;
  const announced =
    app.emails.some((e) => e.type === app.stage && e.status === "SENT") ||
    (app.stage === Stage.REJECTED && app.round1Decision === "REJECT" && app.round1EmailSentAt !== null);
  return announced ? app.stage : Stage.INTERVIEW;
}
