import { applySecurityHeaders } from "../_lib/http.js";

// STUB — no sandbox execution backend is wired up yet.
// Returns 501 so the frontend honestly reports preview unavailability
// for non-JS stacks instead of fabricating a running app.
export default function handler(req, res) {
  applySecurityHeaders(req, res, "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();
  return res.status(501).json({
    message: "Preview backend is not yet configured for this project's stack.",
  });
}
