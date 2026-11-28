import { GITHUB_USER } from "../data/techCatalog";
import type { ContributionsCollection, GitHubProfile, GitHubRepo } from "../types/portfolio";

export interface RepoTreeResponse {
  tree?: { path: string; type: string }[];
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(url, init);
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

const ghJson = <T>(path: string) => fetchJson<T>(`/api/github?path=${encodeURIComponent(path)}`);

export const getProfile = () => ghJson<GitHubProfile>(`users/${GITHUB_USER}`);

export async function getRepos(): Promise<GitHubRepo[]> {
  return (await ghJson<GitHubRepo[]>(`users/${GITHUB_USER}/repos?per_page=100&sort=updated`)) ?? [];
}

export const getLanguages = (repoName: string) =>
  ghJson<Record<string, number>>(`repos/${GITHUB_USER}/${repoName}/languages`);

export async function searchAuthored(type: "pr" | "issue"): Promise<number | null> {
  const data = await ghJson<{ total_count?: number }>(`search/issues?q=author:${GITHUB_USER}+type:${type}`);
  return typeof data?.total_count === "number" ? data.total_count : null;
}

export const getRepoTree = (repoName: string, branch = "main") =>
  ghJson<RepoTreeResponse>(`repos/${GITHUB_USER}/${repoName}/git/trees/${branch}?recursive=1`);

export function rawFileUrl(repoName: string, branch: string, path: string): string {
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  return `https://raw.githubusercontent.com/${encodeURIComponent(GITHUB_USER)}/${encodeURIComponent(repoName)}/${encodeURIComponent(branch)}/${encodedPath}`;
}

export async function getContributions(from: string, to: string): Promise<ContributionsCollection | null> {
  const json = await fetchJson<{ data?: { user?: { contributionsCollection?: ContributionsCollection } } }>(
    "/api/github-graphql",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to }),
    },
  );
  return json?.data?.user?.contributionsCollection ?? null;
}
