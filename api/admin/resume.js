import { verifyAdminToken } from "../_lib/adminAuth.js";
import { guardMethod } from "../_lib/http.js";

const REPO   = () => process.env.GITHUB_REPO;    // e.g. karanjha000/Karan_Portfolio
const BRANCH = () => process.env.GITHUB_BRANCH || "development";
const TOKEN  = () => process.env.GITHUB_TOKEN;
const FILE_PATH = "public/resume.pdf";

async function ghRequest(path, method, body) {
  const res = await fetch(`https://api.github.com/repos/${REPO()}/contents/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${TOKEN()}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || `GitHub ${res.status}`);
  }
  return res.json();
}

/** POST /api/admin/resume — commit new resume.pdf to the repo */
export default async function handler(req, res) {
  if (!guardMethod(req, res, "POST")) return;

  const { token, base64 } = req.body ?? {};
  if (!verifyAdminToken(token)) return res.status(401).json({ error: "Unauthorized" });
  if (!base64 || typeof base64 !== "string") return res.status(400).json({ error: "base64 PDF required" });
  if (base64.length > 7_000_000) return res.status(413).json({ error: "PDF too large (max ~5MB)" });
  if (!Buffer.from(base64.slice(0, 12), "base64").toString("ascii").startsWith("%PDF-")) {
    return res.status(400).json({ error: "Invalid PDF file" });
  }
  if (!REPO() || !TOKEN()) return res.status(500).json({ error: "GitHub not configured" });

  try {
    // Get current file SHA (needed to update existing file)
    let sha;
    try {
      const current = await ghRequest(`${FILE_PATH}?ref=${BRANCH()}`, "GET");
      sha = current.sha;
    } catch { /* file may not exist yet */ }

    await ghRequest(FILE_PATH, "PUT", {
      message:  "admin: update resume.pdf",
      content:  base64,
      branch:   BRANCH(),
      ...(sha ? { sha } : {}),
    });

    return res.status(200).json({ success: true });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
