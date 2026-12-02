// POST /api/send  -> sends ONE email through Gmail SMTP and returns { ok: true, messageId }.
// Called by the recruitment backend (which cannot use SMTP on its own host). It is protected by a shared
// secret and only sends to the allowed student domain, so it cannot be used as an open mail relay.
//
// Environment variables (set in Vercel):
//   MAIL_RELAY_KEY            long random secret; the caller sends it in the x-relay-key header
//   EMAIL_USER                the Gmail account that sends the mail
//   EMAIL_APP_PASSWORD        that account's 16-letter Google app password
//   EMAIL_FROM                optional, e.g. "TAM Recruitment <tam@example.com>"
//   EMAIL_REPLY_TO            optional
//   ALLOWED_RECIPIENT_DOMAIN  optional, defaults to vitstudent.ac.in

const crypto = require("crypto");
const nodemailer = require("nodemailer");

const ALLOWED_DOMAIN = (process.env.ALLOWED_RECIPIENT_DOMAIN || "vitstudent.ac.in").toLowerCase();
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
const CID_RE = /^[A-Za-z0-9._@-]{1,100}$/;
const MAX_TEXT = 20000;
const MAX_HTML = 100000;
const MAX_ATTACHMENTS = 3;
const MAX_ATTACHMENT_B64 = 400000; // ~300 KB of file data

function keyMatches(received, expected) {
  if (typeof received !== "string" || !expected) return false;
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

let transporter;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_APP_PASSWORD },
    });
  }
  return transporter;
}

// Returns an error message, or null when the payload is fine
function validate(body) {
  const { to, subject, text, html, attachments } = body;
  if (typeof to !== "string" || !EMAIL_RE.test(to.trim())) return "A single valid recipient is required";
  if (!to.trim().toLowerCase().endsWith("@" + ALLOWED_DOMAIN)) return `Recipient must be an @${ALLOWED_DOMAIN} address`;
  if (typeof subject !== "string" || subject.length < 1 || subject.length > 200 || /[\r\n]/.test(subject)) {
    return "Subject must be 1 to 200 characters with no line breaks";
  }
  if (text !== undefined && (typeof text !== "string" || text.length > MAX_TEXT)) return "Invalid text";
  if (html !== undefined && (typeof html !== "string" || html.length > MAX_HTML)) return "Invalid html";
  if (!text && !html) return "text or html is required";
  if (attachments !== undefined) {
    if (!Array.isArray(attachments) || attachments.length > MAX_ATTACHMENTS) return "Invalid attachments";
    for (const a of attachments) {
      if (!a || typeof a.filename !== "string" || a.filename.length > 100) return "Invalid attachment filename";
      if (typeof a.contentBase64 !== "string" || a.contentBase64.length > MAX_ATTACHMENT_B64) return "Invalid attachment content";
      if (a.contentType !== undefined && (typeof a.contentType !== "string" || a.contentType.length > 100)) return "Invalid attachment type";
      if (a.cid !== undefined && (typeof a.cid !== "string" || !CID_RE.test(a.cid))) return "Invalid attachment cid";
    }
  }
  return null;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!process.env.MAIL_RELAY_KEY || !process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    return res.status(503).json({ error: "Relay is not configured" });
  }
  if (!keyMatches(req.headers["x-relay-key"], process.env.MAIL_RELAY_KEY)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const problem = validate(body);
  if (problem) return res.status(400).json({ error: problem });

  const user = process.env.EMAIL_USER;
  const mail = {
    from: process.env.EMAIL_FROM || `Club Recruitment Team <${user}>`,
    replyTo: process.env.EMAIL_REPLY_TO || user,
    to: body.to.trim(),
    subject: body.subject,
    text: body.text,
    html: body.html,
    attachments: (body.attachments || []).map((a) => ({
      filename: a.filename,
      content: Buffer.from(a.contentBase64, "base64"),
      contentType: a.contentType,
      ...(a.cid ? { cid: a.cid, contentDisposition: "inline" } : {}),
    })),
  };

  try {
    // Must be awaited: Vercel pauses a function as soon as it responds
    const info = await getTransporter().sendMail(mail);
    return res.status(200).json({ ok: true, messageId: info.messageId });
  } catch (err) {
    console.error("Relay send failed", err);
    return res.status(502).json({ error: String((err && err.message) || err).slice(0, 200) });
  }
};
