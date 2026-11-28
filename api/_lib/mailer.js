import nodemailer from "nodemailer";

const EMAIL_CSS = `
  body { font-family: Arial, sans-serif; color: #333; background-color: #f9f9f9; }
  .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 40px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  .header { border-bottom: 3px solid #007bff; padding-bottom: 20px; margin-bottom: 30px; }
  .header h1 { margin: 0; color: #0a192f; font-size: 24px; }
  .section { margin-bottom: 25px; }
  .label { color: #6b7280; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; margin-bottom: 8px; }
  .value { color: #1f2933; font-size: 14px; line-height: 1.6; }
  .message-box { background-color: #f3f4f6; border-left: 4px solid #007bff; padding: 16px; border-radius: 4px; margin-top: 10px; }
  .message-text { color: #1f2933; font-size: 14px; line-height: 1.8; white-space: pre-wrap; word-break: break-word; }
  .footer { border-top: 1px solid #e5e7eb; padding-top: 20px; margin-top: 30px; text-align: center; font-size: 12px; color: #6b7280; }
`;

let cachedTransporter = null;

export function getTransporter() {
  if (cachedTransporter) return cachedTransporter;

  if (process.env.NODE_ENV === "development" || !process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    cachedTransporter = {
      sendMail: async () => ({
        messageId: `<dev-${Date.now()}@example.com>`,
        response: "Message logged",
      }),
    };
    return cachedTransporter;
  }

  const port = Number(process.env.EMAIL_PORT) || 587;
  cachedTransporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  return cachedTransporter;
}

export function renderEmailDocument({ title, bodyHtml, footerHtml }) {
  return `<!DOCTYPE html>
<html>
<head><style>${EMAIL_CSS}</style></head>
<body>
  <div class="container">
    <div class="header"><h1>${title}</h1></div>
    ${bodyHtml}
    <div class="footer">${footerHtml}</div>
  </div>
</body>
</html>`;
}
