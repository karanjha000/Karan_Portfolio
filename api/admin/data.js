import { verifyAdminToken } from "../_lib/adminAuth.js";
import { applySecurityHeaders } from "../_lib/http.js";

/** GET /api/admin/data — returns current portfolio-data.json from the gist */
export default async function handler(req, res) {
  applySecurityHeaders(req, res, "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const token = (req.headers.authorization || "").replace("Bearer ", "").trim();
  if (!verifyAdminToken(token)) return res.status(401).json({ error: "Unauthorized" });

  const gistId = process.env.PORTFOLIO_GIST_ID;
  const ghToken = process.env.GITHUB_TOKEN;

  if (!gistId || !ghToken) return res.status(500).json({ error: "Gist not configured" });

  try {
    const r = await fetch(`https://api.github.com/gists/${gistId}`, {
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      signal: AbortSignal.timeout(5000),
    });
    if (!r.ok) throw new Error("GitHub API error");
    const gist = await r.json();
    const content = gist.files?.["portfolio-data.json"]?.content ?? "{}";
    return res.status(200).json(JSON.parse(content));
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
