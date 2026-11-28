import { timingSafeEqual } from "crypto";
import { guardMethod, isRateLimited } from "../_lib/http.js";
import { signAdminToken } from "../_lib/adminAuth.js";

export default function handler(req, res) {
  if (!guardMethod(req, res, "POST")) return;
  if (isRateLimited(req, "admin-auth", { windowMs: 900_000, max: 10 })) {
    return res.status(429).json({ error: "Too many login attempts. Try again later." });
  }

  const { password } = req.body ?? {};
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) return res.status(500).json({ error: "Admin not configured" });
  if (!password || typeof password !== "string")
    return res.status(400).json({ error: "Password required" });

  // Constant-time compare
  try {
    const a = Buffer.from(password.padEnd(128).slice(0, 128));
    const b = Buffer.from(expected.padEnd(128).slice(0, 128));
    const ok = timingSafeEqual(a, b) && password === expected;
    if (!ok) return res.status(401).json({ error: "Invalid password" });
  } catch {
    return res.status(401).json({ error: "Invalid password" });
  }

  return res.status(200).json({ token: signAdminToken() });
}
