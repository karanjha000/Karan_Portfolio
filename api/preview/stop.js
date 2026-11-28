import { applySecurityHeaders } from "../_lib/http.js";

// STUB — pairs with api/preview/start.js.
export default function handler(req, res) {
  applySecurityHeaders(req, res, "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();
  return res.status(501).json({
    message: "Preview backend is not yet configured for this project's stack.",
  });
}
