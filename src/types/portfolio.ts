export type PanelType =
  | "skills"
  | "experience"
  | "projects"
  | "education"
  | "github"
  | "contact"
  | "getintouch"
  | "resumeview";

export type SkillCategory =
  | "Languages"
  | "Frontend"
  | "Backend"
  | "Database"
  | "DevOps"
  | "Others";

export interface NavItem {
  label: string;
  panel: PanelType;
}

export interface TileConfig {
  id: PanelType;
  eyebrow: string;
  title: string;
  defaultPreview: string;
}

export interface ContactMethod {
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

export interface CodeZoneConfig {
  id: string;
  className: string;
  label: string;
  snippets: string[][];
}

export interface EducationFact {
  label: string;
  value: string;
}

export interface ExperienceData {
  organization: string;
  duration: string;
  focusAreas: string[];
  project: {
    name: string;
    type: string;
    role: string;
    note: string;
    repoId: string;
  };
}

export interface ProjectItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  tags: string[];
  language: string | null;
  stars: number;
  forks: number;
  updated: string;
  github: string;
  liveUrl: string | null;
  defaultBranch: string;
  images: string[];
}

export interface SkillEntry {
  name: string;
  category: SkillCategory;
  source: "resume" | "github" | "both";
  projectIds: Set<string>;
  details: string[] | null;
}

export type SkillCatalog = Record<string, SkillEntry>;

export interface GitHubProfile {
  login: string;
  public_repos: number;
  html_url: string;
}

export interface GitHubRepo {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  html_url: string;
  homepage: string | null;
  default_branch?: string;
}

export interface ContributionsCollection {
  contributionCalendar: {
    weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
  };
  commitContributionsByRepository: {
    repository: { name: string };
    contributions: { nodes: { occurredAt: string; commitCount: number }[] };
  }[];
}

export interface RecentActivityItem {
  repo: string;
  commits: number | null;
  date: string;
}

export interface GithubActivityData {
  profile: GitHubProfile | null;
  repos: GitHubRepo[];
  weeksMatrix: number[][] | null;
  totalCommits: number;

  commitDataAvailable: boolean;
  apiUnavailable: boolean;
  languageCounts: Record<string, number>;
  currentStreak: number;
  longestStreak: number;
  activeRepos: number;
  pullRequests: number | null;
  issues: number | null;
  recentActivity: RecentActivityItem[];
}
