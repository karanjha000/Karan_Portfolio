import { guardMethod } from "./_lib/http.js";

const GITHUB_USER = process.env.GITHUB_USER || "karanjha000";

const CONTRIBUTIONS_QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          weeks { contributionDays { date contributionCount } }
        }
        commitContributionsByRepository(maxRepositories: 25) {
          repository { name }
          contributions(first: 30, orderBy: { field: OCCURRED_AT, direction: DESC }) {
            nodes { occurredAt commitCount }
          }
        }
      }
    }
  }
`;

export default async function handler(req, res) {
  if (!guardMethod(req, res, "POST")) return;
  if (!process.env.GITHUB_TOKEN) {
    return res.status(500).json({ error: "GITHUB_TOKEN not configured" });
  }

  const body = req.body && typeof req.body === "object" ? req.body : {};
  const from = body.from ?? body.variables?.from;
  const to = body.to ?? body.variables?.to;

  if (
    typeof from !== "string" ||
    typeof to !== "string" ||
    Number.isNaN(Date.parse(from)) ||
    Number.isNaN(Date.parse(to))
  ) {
    return res.status(400).json({ error: "Valid ISO date range (from, to) is required" });
  }

  try {
    const ghRes = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: CONTRIBUTIONS_QUERY,
        variables: { login: GITHUB_USER, from, to },
      }),
    });
    const text = await ghRes.text();
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    res.setHeader("Content-Type", "application/json");
    return res.status(ghRes.status).send(text);
  } catch {
    return res.status(502).json({ error: "GitHub GraphQL request failed" });
  }
}
