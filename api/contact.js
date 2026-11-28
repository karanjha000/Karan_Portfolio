import { escapeHtml, guardMethod, isRateLimited, stripHeaderChars } from "./_lib/http.js";
import { getTransporter, renderEmailDocument } from "./_lib/mailer.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (!guardMethod(req, res, "POST")) return;
  if (isRateLimited(req, "contact", { windowMs: 600_000, max: 5 })) {
    return res.status(429).json({ error: "Too many messages sent. Please try again later." });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const { name, email, subject, message, timestamp } = body;

    if (typeof name !== "string" || typeof email !== "string" || typeof message !== "string") {
      return res.status(400).json({ error: "Missing or invalid required fields" });
    }

    const sanitizedName = name.trim().slice(0, 100);
    const sanitizedEmail = email.trim().toLowerCase().slice(0, 254);
    const sanitizedSubject = (typeof subject === "string" ? subject.trim() : "").slice(0, 150);
    const sanitizedMessage = message.trim().slice(0, 5000);

    if (!sanitizedName || !sanitizedMessage) {
      return res.status(400).json({ error: "Name and message cannot be empty" });
    }
    if (!EMAIL_RE.test(sanitizedEmail)) {
      return res.status(400).json({ error: "Invalid email format" });
    }

    const parsedTime = timestamp ? new Date(timestamp) : new Date();
    const receivedAt = Number.isNaN(parsedTime.getTime()) ? new Date() : parsedTime;
    const transporter = getTransporter();
    const safeFromName = stripHeaderChars(sanitizedName);
    const safeSubject = stripHeaderChars(sanitizedSubject);
    const escapedEmail = escapeHtml(sanitizedEmail);
    const escapedName = escapeHtml(sanitizedName);
    const escapedMessage = escapeHtml(sanitizedMessage, { preserveNewlines: true });

    await Promise.all([
      transporter.sendMail({
        from: `"${safeFromName}" <${process.env.EMAIL_USER || "noreply@example.com"}>`,
        to: process.env.RECIPIENT_EMAIL,
        replyTo: sanitizedEmail,
        subject: safeSubject ? `Portfolio: ${safeSubject}` : `Message from ${safeFromName}`,
        html: renderEmailDocument({
          title: "Message Received",
          bodyHtml: `
            <div class="section"><div class="label">From</div><div class="value">${escapedName}</div></div>
            <div class="section"><div class="label">Contact Email</div><div class="value"><a href="mailto:${escapedEmail}" style="color:#007bff;text-decoration:none;">${escapedEmail}</a></div></div>
            ${sanitizedSubject ? `<div class="section"><div class="label">Subject</div><div class="value">${escapeHtml(sanitizedSubject)}</div></div>` : ""}
            <div class="section"><div class="label">Message</div><div class="message-box"><div class="message-text">${escapedMessage}</div></div></div>
          `,
          footerHtml: `<div>Received on ${escapeHtml(receivedAt.toLocaleString())}</div>`,
        }),
      }),
      transporter.sendMail({
        from: process.env.EMAIL_USER || "noreply@example.com",
        to: sanitizedEmail,
        replyTo: process.env.RECIPIENT_EMAIL,
        subject: "We Received Your Message",
        html: renderEmailDocument({
          title: "Thank You for Reaching Out",
          bodyHtml: `
            <div class="section">
              <p class="value">Hi ${escapedName},</p>
              <p class="value">Thank you for visiting my portfolio and taking the time to send me a message. I have received your inquiry and will get back to you as soon as possible.</p>
              <p class="value" style="font-weight:600;">Your Message:</p>
              <div class="message-box"><div class="message-text">${escapedMessage}</div></div>
              <p class="value" style="margin-top:20px;">I appreciate your interest and will be in touch shortly.</p>
              <p class="value">Best regards,<br>Karan Jha</p>
            </div>
          `,
          footerHtml: "<p>This is an automated confirmation email. Please do not reply to this email.</p>",
        }),
      }),
    ]);

    return res.status(201).json({ success: true, message: "Message sent successfully" });
  } catch (error) {
    console.error("Contact error:", error.message);
    return res.status(500).json({ error: "Failed to send message" });
  }
}
