import { escapeHtml, getClientIp, guardMethod, isRateLimited } from "./_lib/http.js";
import { getTransporter, renderEmailDocument } from "./_lib/mailer.js";

function parseUserAgent(ua) {
  if (!ua) return { browser: "Unknown", os: "Unknown", device: "Unknown" };

  const browser =
    /Edge|Edg/i.test(ua) ? "Edge" :
    /OPR/i.test(ua) ? "Opera" :
    /Chrome|CriOS/i.test(ua) ? "Chrome" :
    /Safari/i.test(ua) ? "Safari" :
    /Firefox/i.test(ua) ? "Firefox" : "Unknown";

  const os =
    /Windows/i.test(ua) ? "Windows" :
    /iPhone|iPad|iPod/i.test(ua) ? "iOS" :
    /Android/i.test(ua) ? "Android" :
    /Mac/i.test(ua) ? "macOS" :
    /Linux/i.test(ua) ? "Linux" : "Unknown";

  const device =
    /Tablet|iPad/i.test(ua) ? "Tablet" :
    /Mobile|Android|iPhone|iPod/i.test(ua) ? "Mobile" : "Desktop";

  return { browser, os, device };
}

export default async function handler(req, res) {
  if (!guardMethod(req, res, "POST")) return;
  if (isRateLimited(req, "visit", { windowMs: 600_000, max: 10 })) {
    return res.status(429).json({ error: "Too many requests" });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const referrer = typeof body.referrer === "string" && body.referrer.trim() ? body.referrer.trim().slice(0, 200) : "Direct Visit";

    const visitTime = new Date().toLocaleString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    });

    const clientIP = getClientIp(req);
    const userAgentString = String(req.headers["user-agent"] || "Unknown").slice(0, 300);
    const { browser, os, device } = parseUserAgent(userAgentString);

    const rows = [
      ["Visit Date & Time", visitTime],
      ["Visitor IP Address", clientIP],
      ["Browser", browser],
      ["Operating System", os],
      ["Device Type", device],
      ["Full User Agent", userAgentString],
      ["Referrer/Source", referrer],
    ];

    await getTransporter().sendMail({
      from: process.env.EMAIL_USER || "noreply@example.com",
      to: process.env.RECIPIENT_EMAIL,
      subject: "Portfolio Visit Notification",
      html: renderEmailDocument({
        title: "Portfolio Visit",
        bodyHtml: rows
          .map(([label, val]) => `<div class="section"><div class="label">${escapeHtml(label)}</div><div class="value">${escapeHtml(val)}</div></div>`)
          .join(""),
        footerHtml: "<p>This is an automated notification from your portfolio.</p>",
      }),
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Visit error:", error.message);
    return res.status(500).json({ error: "Failed to track visit" });
  }
}
