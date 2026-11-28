import { createHmac, timingSafeEqual } from "crypto";

const SECRET = () => process.env.ADMIN_JWT_SECRET || "change-me-in-env";
const WINDOW = 8 * 60 * 60 * 1000; // 8 hours

function windowId() { return Math.floor(Date.now() / WINDOW); }

export function signAdminToken() {
  const payload = `admin:${windowId()}`;
  const sig = createHmac("sha256", SECRET()).update(payload).digest("hex");
  return `${Buffer.from(payload).toString("base64url")}.${sig}`;
}

export function verifyAdminToken(token) {
  try {
    const [b64, sig] = (token || "").split(".");
    if (!b64 || !sig) return false;
    const payload = Buffer.from(b64, "base64url").toString();
    const expected = createHmac("sha256", SECRET()).update(payload).digest("hex");
    // timing-safe compare (pad to same length)
    const a = Buffer.from(sig.padEnd(64, "0").slice(0, 64));
    const b = Buffer.from(expected.padEnd(64, "0").slice(0, 64));
    if (!timingSafeEqual(a, b) || sig !== expected) return false;
    const wid = parseInt(payload.split(":")[1], 10);
    return Math.abs(windowId() - wid) <= 1; // allow 1-window overlap
  } catch { return false; }
}
