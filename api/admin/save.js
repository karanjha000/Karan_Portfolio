import { verifyAdminToken } from "../_lib/adminAuth.js";
import { guardMethod } from "../_lib/http.js";

const ALLOWED_SECTIONS = new Set(["profile", "contact", "experience", "skills"]);

/** POST /api/admin/save — patch a section in the gist JSON */
export default async function handler(req, res) {
  if (!guardMethod(req, res, "POST")) return;

  const { token, section, data } = req.body ?? {};
  if (!verifyAdminToken(token)) return res.status(401).json({ error: "Unauthorized" });
  if (!ALLOWED_SECTIONS.has(section)) return res.status(400).json({ error: "Invalid section" });

  const gistId  = process.env.PORTFOLIO_GIST_ID;
  const ghToken = process.env.GITHUB_TOKEN;
  if (!gistId || !ghToken) return res.status(500).json({ error: "Gist not configured" });

  try {
    // Fetch current gist content
    const getRes = await fetch(`https://api.github.com/gists/${gistId}`, {
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      signal: AbortSignal.timeout(6000),
    });
    if (!getRes.ok) throw new Error("Failed to fetch gist");
    const gist = await getRes.json();
    const existing = JSON.parse(gist.files?.["portfolio-data.json"]?.content ?? "{}");

    // Merge the updated section
    const updated = { ...existing, [section]: data, _updated: new Date().toISOString() };

    // Push updated gist
    const patchRes = await fetch(`https://api.github.com/gists/${gistId}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${ghToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        files: { "portfolio-data.json": { content: JSON.stringify(updated, null, 2) } },
      }),
      signal: AbortSignal.timeout(6000),
    });
    if (!patchRes.ok) throw new Error("Failed to update gist");

    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
