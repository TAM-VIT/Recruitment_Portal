import { sendEmail } from "../emailer";
import { HttpError } from "../errors";

// Uses the shared emailer module (src/emailer), so there is one set of email settings:
// EMAIL_USER, EMAIL_APP_PASSWORD and optionally EMAIL_FROM, or MAIL_RELAY_URL + MAIL_RELAY_KEY when the host blocks SMTP
// MAIL_DISABLED=true switches ALL email off, whatever else is set: messages are only printed to the console.
// Use it for load tests and local trials so no real mailbox is ever emailed. It also overrides a value in .env.
const configured =
  process.env.MAIL_DISABLED !== "true" &&
  ((!!process.env.MAIL_RELAY_URL && !!process.env.MAIL_RELAY_KEY) ||
    (!!process.env.EMAIL_USER && !!process.env.EMAIL_APP_PASSWORD));

// Returns true when the email was really sent, false when it was only printed (development, no email settings)
// attachments: e.g. the inline club logo the designed emails reference as cid:...
export async function sendMail(
  to: string,
  subject: string,
  text: string,
  html?: string,
  attachments?: unknown[]
): Promise<boolean> {
  if (!configured) {
    // development only: print the email instead of sending it
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[DEV EMAIL] to: ${to}\n${subject}\n${text}\n`);
      return false;
    }
    throw new HttpError(503, "Email service is not configured", "EMAIL_NOT_CONFIGURED");
  }
  try {
    await sendEmail({ to, subject, text, ...(html ? { html } : {}), ...(attachments?.length ? { attachments } : {}) });
    return true;
  } catch (e) {
    console.error("Email failed", e);
    throw new HttpError(502, "Couldn't send the email. Please try again.", "EMAIL_FAILED");
  }
}
