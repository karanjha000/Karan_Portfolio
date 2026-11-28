import {
  EXCLUDE_SUBSTRINGS,
  GITHUB_USER,
  KNOWN_IMAGES,
  PRIORITY_MATCHERS,
  RESUME_VERIFIED_TAGS,
} from "../data/techCatalog";
import type { GitHubRepo, ProjectItem } from "../types/portfolio";
import { getLanguages } from "./githubApi";
import { detectProjectTech } from "./techDetector";
import { safeExternalUrl } from "./url";

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const NORMALIZED_PRIORITY = PRIORITY_MATCHERS.map(normalize);
const NORMALIZED_RESUME_TAGS = Object.entries(RESUME_VERIFIED_TAGS).map(([k, tags]) => [normalize(k), tags] as const);
const GITHUB_USER_LOWER = GITHUB_USER.toLowerCase();

function isLikelyRealProject(repo: GitHubRepo): boolean {
  const lower = repo.name.toLowerCase();
  return lower !== GITHUB_USER_LOWER && !EXCLUDE_SUBSTRINGS.some((ex) => lower.includes(ex));
}

function priorityIndex(repoName: string): number {
  const n = normalize(repoName);
  const idx = NORMALIZED_PRIORITY.findIndex((m) => n.includes(m));
  return idx === -1 ? NORMALIZED_PRIORITY.length : idx;
}

function resumeTagsFor(repoName: string): string[] {
  const n = normalize(repoName);
  return NORMALIZED_RESUME_TAGS.find(([key]) => n.includes(key))?.[1] ?? [];
}

const humanizeName = (name: string) => name.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
const truncate = (str: string, max: number) => (str.length > max ? `${str.slice(0, max - 1).trim()}…` : str);

export async function buildProjects(repos: GitHubRepo[]): Promise<ProjectItem[]> {
  const candidateRepos = repos
    .filter(isLikelyRealProject)
    .map((repo) => ({ repo, priority: priorityIndex(repo.name), pushedMs: Date.parse(repo.pushed_at) || 0 }))
    .sort((a, b) => (a.priority !== b.priority ? a.priority - b.priority : b.pushedMs - a.pushedMs))
    .map((entry) => entry.repo);

  const ENRICH_LIMIT = 15;
  const enriched = new Map<string, { languages: string[]; tech: string[] }>();

  await Promise.all(
    candidateRepos.slice(0, ENRICH_LIMIT).map(async (r) => {
      const [breakdown, tech] = await Promise.all([
        getLanguages(r.name),
        detectProjectTech(r.name, r.default_branch || "main"),
      ]);
      enriched.set(r.name, {
        languages: breakdown ? Object.keys(breakdown) : r.language ? [r.language] : [],
        tech,
      });
    }),
  );

  return candidateRepos.map((r) => {
    const info = enriched.get(r.name);
    const baseLangs = info ? info.languages : r.language ? [r.language] : [];
    const tags = [...new Set([...baseLangs, ...(info?.tech ?? []), ...resumeTagsFor(r.name)])];

    return {
      id: r.name,
      title: humanizeName(r.name),
      shortDesc: r.description ? truncate(r.description, 90) : "No description provided.",
      fullDesc: r.description || "No description has been provided for this repository yet.",
      tags,
      language: r.language,
      stars: r.stargazers_count,
      forks: r.forks_count,
      updated: r.pushed_at,
      github: safeExternalUrl(r.html_url) || "#",
      liveUrl: safeExternalUrl(r.homepage),
      defaultBranch: r.default_branch || "main",
      images: KNOWN_IMAGES[r.name] || [],
    };
  });
}
