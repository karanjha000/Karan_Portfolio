import { escapeHtml, getClientIp, guardMethod, isRateLimited } from "./_lib/http.js";
import { getTransporter, renderEmailDocument } from "./_lib/mailer.js";

// Server-side dedup: fingerprint → last-notified timestamp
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

function dedupKey(ip, body) {
  return `${ip}|${body.screen ?? ""}|${body.timezone ?? ""}|${body.canvasHash ?? ""}`;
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
  // ip-api.com: 1,000 req/min, no API key, permanently free
  if (!ip || ip === "Unknown" || ip.startsWith("127.") || ip.startsWith("::1")) return null;
  try {
    const res = await fetch(
      `http://ip-api.com/json/${ip}?fields=status,country,regionName,city,isp,org,lat,lon`,
      { signal: AbortSignal.timeout(4000) }
    );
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

    const geo = await fetchGeoLocation(clientIP);
    const str = (v) => (v != null && v !== "" ? String(v) : "—");

    const rows = [
      ["🕐 Visit Time",           visitTime],
      ["🌐 IP Address",           clientIP],
      ["🗺️  Country",              str(geo?.country)],
      ["📍 Region / City",        geo ? `${geo.regionName}, ${geo.city}` : "—"],
      ["🏢 ISP / Org",            str(geo?.org || geo?.isp)],
      ["🧭 Coordinates",          geo ? `${geo.lat}, ${geo.lon}` : "—"],
      ["🌍 Timezone",             str(body.timezone)],
      ["⏱️  TZ Offset",            body.timezoneOffset != null ? `UTC${body.timezoneOffset <= 0 ? "+" : ""}${-body.timezoneOffset / 60}` : "—"],
      ["🖥️  Browser",              browser],
      ["💻 OS",                   os],
      ["📱 Device",               device],
      ["📐 Screen",               str(body.screen)],
      ["🪟 Viewport",             body.viewportW ? `${body.viewportW}x${body.viewportH}` : "—"],
      ["🎨 Color Depth",          body.colorDepth ? `${body.colorDepth}-bit` : "—"],
      ["🔍 Pixel Ratio",          body.pixelRatio ? `${body.pixelRatio}x` : "—"],
      ["👆 Touch Points",         body.touchPoints != null ? String(body.touchPoints) : "—"],
      ["🗣️  Language",             str(body.language)],
      ["🌐 All Languages",        str(body.languages)],
      ["⚡ Connection",           str(body.connectionType)],
      ["📶 Downlink",             body.downlink ? `${body.downlink} Mbps` : "—"],
      ["📡 RTT",                  body.rtt ? `${body.rtt} ms` : "—"],
      ["🧠 CPU Cores",            body.cores ? String(body.cores) : "—"],
      ["💾 RAM",                  body.ram != null ? `${body.ram} GB` : "—"],
      ["🍪 Cookies",              body.cookiesEnabled ? "Enabled" : "Disabled"],
      ["🚫 Do Not Track",         body.doNotTrack === "1" ? "Enabled" : "Disabled"],
      ["🔗 Referrer",             str(body.referrer).slice(0, 200)],
      ["📋 Platform",             str(body.platform)],
      ["🖼️  Canvas Fingerprint",   str(body.canvasHash)],
    ];

    await getTransporter().sendMail({
      from: process.env.EMAIL_USER || "noreply@example.com",
      to: process.env.RECIPIENT_EMAIL,
      subject: "🔔 Portfolio Visit — Visitor Accepted Tracking",
      html: renderEmailDocument({
        title: "Portfolio Visit",
        bodyHtml: rows
          .map(([label, val]) =>
            `<div class="section"><div class="label">${escapeHtml(label)}</div><div class="value">${escapeHtml(val)}</div></div>`
          )
          .join(""),
        footerHtml: "<p>Visitor consented to tracking. Each unique system is tracked once per hour.</p>",
      }),
    });

    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Visit error:", error.message);
    return res.status(500).json({ error: "Failed to track visit" });
  }
}
