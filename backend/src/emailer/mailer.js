const path = require("path");
const fs = require("fs");

// Load environment variables from cwd, backend root (.env), or adjacent
require("dotenv").config();
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

/**
 * Validates that essential SMTP environment variables are present.
 * Throws actionable error without exposing sensitive credentials.
 */
function validateConfig() {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error(
            "Mailer configuration error: EMAIL_USER and EMAIL_APP_PASSWORD environment variables are required."
        );
    }
}

/**
 * Creates the standard nodemailer transporter configured for Gmail.
 * Reads credentials securely from environment variables.
 */
function createDefaultTransporter() {
    validateConfig();

    let nodemailer;
    try {
        nodemailer = require("nodemailer");
    } catch {
        throw new Error(
            "Mailer configuration error: 'nodemailer' module is not installed. Please install nodemailer in dependencies to use the default SMTP transporter."
        );
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_APP_PASSWORD
        }
    });
}

/**
 * True when a mail relay is configured. Hosts that block SMTP (e.g. Railway Free/Hobby) can send through the
 * tiny relay in mail-relay/ (deployed on Vercel), which does the SMTP step over there.
 */
function relayConfigured() {
    return !!process.env.MAIL_RELAY_URL && !!process.env.MAIL_RELAY_KEY;
}

/**
 * A transporter with the same sendMail(options) shape as nodemailer's, that posts the message to the relay over HTTPS.
 * From/Reply-To are set by the relay itself, so they are not sent. File attachments (the inline club logo) are sent as base64.
 */
function createRelayTransporter() {
    const url = process.env.MAIL_RELAY_URL.replace(/\/+$/, "") + "/api/send";
    const key = process.env.MAIL_RELAY_KEY;

    return {
        async sendMail(mailOptions) {
            const attachments = (mailOptions.attachments || []).map((a) => {
                let content;
                if (a.path) content = fs.readFileSync(a.path);
                else if (Buffer.isBuffer(a.content)) content = a.content;
                else if (typeof a.content === "string") content = Buffer.from(a.content);
                else throw new Error("Mail relay: unsupported attachment");
                return {
                    filename: a.filename,
                    contentType: a.contentType,
                    cid: a.cid,
                    contentBase64: content.toString("base64")
                };
            });

            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 25000);
            try {
                const res = await fetch(url, {
                    method: "POST",
                    headers: { "content-type": "application/json", "x-relay-key": key },
                    body: JSON.stringify({
                        to: mailOptions.to,
                        subject: mailOptions.subject,
                        text: mailOptions.text,
                        html: mailOptions.html,
                        attachments
                    }),
                    signal: controller.signal
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error("Mail relay error (" + res.status + "): " + (data.error || "unknown"));
                return { messageId: data.messageId, accepted: [mailOptions.to] };
            } finally {
                clearTimeout(timer);
            }
        }
    };
}

let activeTransporter = null;
let isCustomTransporter = false;

/**
 * Replaces the active transporter (useful for unit and integration testing
 * to ensure no real emails are ever dispatched).
 *
 * @param {Object} transporter
 */
function setTransporter(transporter) {
    activeTransporter = transporter;
    isCustomTransporter = true;
}

/**
 * Returns the currently active transporter, lazily creating the default
 * transporter if no custom transporter has been set.
 *
 * @returns {Object}
 */
function getTransporter() {
    if (!activeTransporter) {
        activeTransporter = relayConfigured() ? createRelayTransporter() : createDefaultTransporter();
    }
    return activeTransporter;
}

/**
 * Resets the transporter back to an uninitialized state.
 */
function resetTransporter() {
    activeTransporter = null;
    isCustomTransporter = false;
}

/**
 * Resolves a safe 'From' address derived from configuration.
 * Avoids default placeholder emails (e.g. your_club_email@gmail.com).
 *
 * @returns {string}
 */
function resolveFromAddress() {
    const user = process.env.EMAIL_USER;
    const configuredFrom = process.env.EMAIL_FROM;

    if (configuredFrom && !configuredFrom.includes("your_club_email@gmail.com")) {
        return configuredFrom;
    }

    if (user) {
        return `Club Recruitment Team <${user}>`;
    }

    return "Club Recruitment Team";
}

/**
 * Sends an email using the active or provided transporter.
 *
 * @param {Object} email
 * @param {string} email.to - Recipient email address
 * @param {string} email.subject - Subject line
 * @param {string} [email.message] - Plain text content
 * @param {string} [email.text] - Alternative key for plain text content
 * @param {string} [email.html] - Optional rich HTML formatted body
 * @param {Object} [customTransporter] - Optional custom transporter (for testing/mocking)
 */
async function sendEmail(email, customTransporter = null) {
    const transporterToUse = customTransporter || (isCustomTransporter ? activeTransporter : getTransporter());
    const fromAddress = resolveFromAddress();
    const replyToAddress = process.env.EMAIL_REPLY_TO || process.env.EMAIL_USER;

    const mailOptions = {
        from: fromAddress,
        to: email.to,
        replyTo: email.replyTo || replyToAddress,
        subject: email.subject,
        text: email.message || email.text,
        headers: {
            "X-Priority": "3",
            "Importance": "Normal"
        }
    };

    if (email.html) {
        mailOptions.html = email.html;
    }

    if (email.attachments) {
        mailOptions.attachments = email.attachments;
    }

    return transporterToUse.sendMail(mailOptions);
}

module.exports = {
    sendEmail,
    setTransporter,
    getTransporter,
    resetTransporter,
    resolveFromAddress,
    validateConfig,
    relayConfigured
};
