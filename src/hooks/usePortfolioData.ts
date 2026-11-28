import { useEffect, useState } from "react";
import { getContributions, getProfile, getRepos, searchAuthored } from "../services/githubApi";
import { buildProjects } from "../services/projectBuilder";
import { buildSkillCatalog } from "../services/skillCatalog";
import type {
  ContributionsCollection,
  GithubActivityData,
  GitHubRepo,
  ProjectItem,
  SkillCatalog,
} from "../types/portfolio";

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;
const ONE_DAY_MS = 86_400_000;

const INITIAL_GH_DATA: GithubActivityData = {
  profile: null,
  repos: [],
  weeksMatrix: null,
  totalCommits: 0,

  languageCounts: {},
  currentStreak: 0,
  longestStreak: 0,
  commitDataAvailable: false,
  activeRepos: 0,
  pullRequests: null,
  issues: null,
  recentActivity: [],
  apiUnavailable: false,
};

function computeStreaks(contributions: ContributionsCollection | null, weeksMatrix: number[][]) {
  let longestStreak = 0;
  let running = 0;
  for (const count of weeksMatrix.flat()) {
    running = count > 0 ? running + 1 : 0;
    if (running > longestStreak) longestStreak = running;
  }

  let currentStreak = 0;
  if (contributions) {
    const todayUTCms = Math.floor(Date.now() / ONE_DAY_MS) * ONE_DAY_MS;
    const pastOrToday = contributions.contributionCalendar.weeks
      .flatMap((w) => w.contributionDays)
      .map((d) => ({ ms: new Date(`${d.date}T00:00:00Z`).getTime(), count: d.contributionCount }))
      .filter((d) => d.ms <= todayUTCms)
      .sort((a, b) => a.ms - b.ms);

    let i = pastOrToday.length - 1;
    // Today not being over yet shouldn't break an ongoing streak.
    if (i >= 0 && pastOrToday[i].count === 0) i--;
    while (i >= 0 && pastOrToday[i].count > 0) {
      currentStreak++;
      i--;
    }
  }

  return { currentStreak, longestStreak };
}

function summarizeRepos(repos: GitHubRepo[]) {
  const cutoff = Date.now() - ONE_YEAR_MS;
  const languageCounts: Record<string, number> = {};
  let activeRepos = 0;

  for (const repo of repos) {
    if (new Date(repo.pushed_at).getTime() > cutoff) activeRepos++;
    if (repo.language) languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
  }
  return { activeRepos, languageCounts };
}

export function usePortfolioData() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [projectsLoaded, setProjectsLoaded] = useState(false);
  const [projectsError, setProjectsError] = useState(false);
  const [skillCatalog, setSkillCatalog] = useState<SkillCatalog>(() => buildSkillCatalog([]));
  const [ghData, setGhData] = useState<GithubActivityData>(INITIAL_GH_DATA);
  const [ghLoaded, setGhLoaded] = useState(false);
  const [projectsPreview, setProjectsPreview] = useState<string | null>(null);
  const [githubPreview, setGithubPreview] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPortfolio() {
      const [profile, repos] = await Promise.all([getProfile(), getRepos()]);
      if (cancelled) return;

      let builtProjects: ProjectItem[] = [];
      try {
        builtProjects = await buildProjects(repos);
        if (!cancelled) {
          setProjects(builtProjects);
          setProjectsLoaded(true);
          setProjectsPreview(builtProjects.length ? `${builtProjects.length} shown from GitHub` : "No projects found");
        }
      } catch {
        if (!cancelled) {
          setProjectsError(true);
          setProjectsLoaded(true);
        }
      }

      if (!cancelled) setSkillCatalog(buildSkillCatalog(builtProjects));

      const { activeRepos, languageCounts } = summarizeRepos(repos);
      const now = Date.now();
      const [contributions, pullRequests, issues] = await Promise.all([
        getContributions(new Date(now - ONE_YEAR_MS).toISOString(), new Date(now).toISOString()),
        searchAuthored("pr"),
        searchAuthored("issue"),
      ]);
      if (cancelled) return;

      const weeksMatrix = contributions
        ? contributions.contributionCalendar.weeks.map((w) => w.contributionDays.map((d) => d.contributionCount))
        : Array.from({ length: 52 }, () => Array<number>(7).fill(0));
      const totalCommits = weeksMatrix.flat().reduce((sum, n) => sum + n, 0);
      const commitDataAvailable = Boolean(contributions);
      const { currentStreak, longestStreak } = computeStreaks(contributions, weeksMatrix);

      const recentActivity = contributions
        ? contributions.commitContributionsByRepository
            .flatMap((rc) =>
              rc.contributions.nodes.map((n) => ({
                repo: rc.repository.name,
                commits: n.commitCount,
                date: n.occurredAt,
              })),
            )
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 5)
        : [];

      setGhData({
        profile,
        repos,
        weeksMatrix,
        totalCommits,

        commitDataAvailable,
        apiUnavailable: !profile && repos.length === 0,
        languageCounts,
        currentStreak,
        longestStreak,
        activeRepos,
        pullRequests,
        issues,
        recentActivity,
      });
      setGhLoaded(true);
      setGithubPreview(
        profile
          ? `${profile.public_repos} repos · ${commitDataAvailable ? `${currentStreak}d streak` : "activity syncing"}`
          : "Live data unavailable",
      );
    }

    loadPortfolio();

    if (!sessionStorage.getItem("visitTracked")) {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 5000);
      fetch("/api/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referrer: document.referrer || "Direct",
          timestamp: new Date().toISOString(),
        }),
        signal: controller.signal,
      })
        .then((res) => {
          if (res.ok) sessionStorage.setItem("visitTracked", "true");
        })
        .catch(() => {})
        .finally(() => window.clearTimeout(timeout));
    }

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    projects,
    projectsLoaded,
    projectsError,
    skillCatalog,
    ghData,
    ghLoaded,
    projectsPreview,
    githubPreview,
  };
}
