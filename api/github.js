import { applySecurityHeaders } from "./_lib/http.js";

const GITHUB_USER = process.env.GITHUB_USER || "karanjha000";
const REPO_SEGMENT = "[A-Za-z0-9._-]+";
const BRANCH_SEGMENT = "[A-Za-z0-9._/-]+";

function isAllowedGitHubPath(rawPath) {
  if (typeof rawPath !== "string" || !rawPath || rawPath.length > 300) return false;
  if (rawPath.includes("..") || rawPath.includes("//") || rawPath.includes("@")) return false;

  const user = GITHUB_USER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp(`^users/${user}$`),
    new RegExp(`^users/${user}/repos(\\?per_page=100&sort=updated)?$`),
    new RegExp(`^repos/${user}/${REPO_SEGMENT}/languages$`),
    new RegExp(`^repos/${user}/${REPO_SEGMENT}/git/trees/${BRANCH_SEGMENT}(\\?recursive=1)?$`),
    new RegExp(`^search/issues\\?q=author:${user}(\\+|%20)type:(pr|issue)$`),
  ];

  return patterns.some((re) => re.test(rawPath));
}

export default async function handler(req, res) {
  applySecurityHeaders(req, res, "GET, OPTIONS");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const { path } = req.query;
  if (!isAllowedGitHubPath(path)) {
    return res.status(400).json({ error: "Invalid or disallowed GitHub API path" });
  }

  const headers = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const ghRes = await fetch(`https://api.github.com/${path}`, { headers });
    const body = await ghRes.text();

    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.setHeader("Content-Type", ghRes.headers.get("content-type") || "application/json");
    return res.status(ghRes.status).send(body);
  } catch {
    return res.status(502).json({ error: "GitHub API request failed" });
  }
}
