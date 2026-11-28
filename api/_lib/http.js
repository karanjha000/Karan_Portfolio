const buckets = new Map();

export function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const raw =
    req.headers["cf-connecting-ip"] ||
    (typeof forwarded === "string" ? forwarded.split(",")[0] : "") ||
    req.headers["x-real-ip"] ||
    req.socket?.remoteAddress ||
    "Unknown";
  return String(raw).trim();
}

export function applySecurityHeaders(req, res, methods = "POST, OPTIONS") {
  const allowed = (process.env.CORS_ORIGIN || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  const origin = req.headers.origin;

  if (allowed.includes("*")) {
    res.setHeader("Access-Control-Allow-Origin", "*");
  } else if (origin && allowed.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  res.setHeader("Access-Control-Allow-Methods", methods);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Max-Age", "86400");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
}

export function guardMethod(req, res, allowedMethod) {
  applySecurityHeaders(req, res, `${allowedMethod}, OPTIONS`);
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return false;
  }
  if (req.method !== allowedMethod) {
    res.status(405).json({ error: "Method not allowed" });
    return false;
  }
  return true;
}

export function isRateLimited(req, scope, { windowMs = 600_000, max = 10 } = {}) {
  const now = Date.now();
  const key = `${scope}:${getClientIp(req)}`;
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);

  if (hits.length >= max) {
    buckets.set(key, hits);
    return true;
  }

  hits.push(now);
  buckets.set(key, hits);

  if (buckets.size > 500) {
    for (const [k, times] of buckets) {
      if (!times.some((t) => now - t < windowMs)) buckets.delete(k);
    }
  }
  return false;
}

export function escapeHtml(value, { preserveNewlines = false } = {}) {
  const escaped = String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
  return preserveNewlines ? escaped.replace(/\r?\n/g, "<br>") : escaped;
}

export function stripHeaderChars(value) {
  return String(value ?? "").replace(/[\r\n"<>]/g, " ").trim();
}
