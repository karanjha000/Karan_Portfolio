import { escapeHtml, getClientIp, guardMethod, isRateLimited } from "./_lib/http.js";
import { getTransporter, renderEmailDocument } from "./_lib/mailer.js";

// In-memory dedup store: key = IP+fingerprint → last notified timestamp
const visitDedup = new Map();
const DEDUP_WINDOW_MS = 60 * 60 * 1000; // 1 hour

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

/** Build a dedup key from IP + screen/timezone fingerprint (device-level, not personal) */
function dedupKey(ip, body) {
  return `${ip}|${body.screen ?? ""}|${body.timezone ?? ""}|${body.platform ?? ""}`;
}

function isDedupBlocked(key) {
  const last = visitDedup.get(key);
  if (!last) return false;
  if (Date.now() - last < DEDUP_WINDOW_MS) return true;
  visitDedup.delete(key);
  return false;
}

function cleanDedup() {
  if (visitDedup.size > 1000) {
    const now = Date.now();
    for (const [k, t] of visitDedup) {
      if (now - t >= DEDUP_WINDOW_MS) visitDedup.delete(k);
    }
  }
}

async function fetchGeoLocation(ip) {
  // ip-api.com: 1,000 req/min free, no key required, permanent free tier
  if (!ip || ip === "Unknown" || ip.startsWith("127.") || ip.startsWith("::1")) return null;
  try {
    const res = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,regionName,city,isp,org,lat,lon`, {
      signal: AbortSignal.timeout(4000),
    });
    const data = await res.json();
    return data.status === "success" ? data : null;
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (!guardMethod(req, res, "POST")) return;
  if (isRateLimited(req, "visit", { windowMs: 60_000, max: 5 })) {
    return res.status(429).json({ error: "Too many requests" });
  }

  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    const clientIP = getClientIp(req);
    const key = dedupKey(clientIP, body);

    if (isDedupBlocked(key)) {
      return res.status(200).json({ success: true, deduplicated: true });
    }
    visitDedup.set(key, Date.now());
    cleanDedup();

    const ua = String(req.headers["user-agent"] || "Unknown").slice(0, 300);
    const { browser, os, device } = parseUserAgent(ua);

    const visitTime = new Date().toLocaleString("en-US", {
      weekday: "long", year: "numeric", month: "long", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "short",
    });

    // Geo lookup (free, no key needed)
    const geo = await fetchGeoLocation(clientIP);

    // Lead details (provided voluntarily by the visitor)
    const lead = body.lead && typeof body.lead === "object" ? body.lead : null;
    const leadName  = typeof lead?.name  === "string" ? lead.name.trim().slice(0, 100)  : null;
    const leadEmail = typeof lead?.email === "string" ? lead.email.trim().slice(0, 200) : null;

    const str = (v) => (v ? String(v) : "—");

    // Build rows — leads first so they're at the top
    const rows = [
      ...(leadName  ? [["👤 Visitor Name",  leadName]]  : []),
      ...(leadEmail ? [["📧 Visitor Email", leadEmail]] : []),
      ["🕐 Visit Time",    visitTime],
      ["🌐 IP Address",    clientIP],
      ["🗺️  Country",       str(geo?.country)],
      ["📍 Region / City", geo ? `${geo.regionName}, ${geo.city}` : "—"],
      ["🏢 ISP / Org",     str(geo?.org || geo?.isp)],
      ["🧭 Coordinates",   geo ? `${geo.lat}, ${geo.lon}` : "—"],
      ["🌍 Timezone",      str(body.timezone)],
      ["🖥️  Browser",       browser],
      ["💻 OS",            os],
      ["📱 Device Type",   device],
      ["📐 Screen",        str(body.screen)],
      ["🎨 Color Depth",   body.colorDepth ? `${body.colorDepth}-bit` : "—"],
      ["🗣️  Language",      str(body.language)],
      ["⚡ Connection",    str(body.connectionType)],
      ["🧠 CPU Cores",     body.cores ? String(body.cores) : "—"],
      ["💾 RAM",           body.ram != null ? `${body.ram} GB` : "—"],
      ["🔗 Referrer",      str(body.referrer).slice(0, 200)],
      ["📋 Platform",      str(body.platform)],
    ];

    const consentStatus = leadName || leadEmail
      ? "✅ Visitor shared their details"
      : "ℹ️ Visitor declined / anonymous visit";

    const bodyHtml = `
      <div class="section"><div class="label">Consent Status</div><div class="value">${escapeHtml(consentStatus)}</div></div>
      ${rows.map(([label, val]) =>
        `<div class="section"><div class="label">${escapeHtml(label)}</div><div class="value">${escapeHtml(val)}</div></div>`
      ).join("")}
    `;

    await getTransporter().sendMail({
      from: process.env.EMAIL_USER || "noreply@example.com",
      to: process.env.RECIPIENT_EMAIL,
      subject: leadName
        ? `🔔 Portfolio Visit — ${leadName} shared their details`
        : "🔔 Portfolio Visit Notification",
      html: renderEmailDocument({
        title: "Portfolio Visit",
        bodyHtml,
        footerHtml: "<p>Automated notification from your portfolio. Each system is tracked once per hour.</p>",
      }),
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Visit error:", error.message);
    return res.status(500).json({ error: "Failed to track visit" });
  }
}
