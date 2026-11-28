import { getRepoTree, rawFileUrl, type RepoTreeResponse } from "./githubApi";

type Parser = (text: string) => string[];

const keysFromPackageJson: Parser = (text) => {
  try {
    const json = JSON.parse(text) as { dependencies?: Record<string, unknown>; devDependencies?: Record<string, unknown> };
    return [...Object.keys(json.dependencies || {}), ...Object.keys(json.devDependencies || {})];
  } catch {
    return [];
  }
};

const matchAllGroup = (text: string, re: RegExp, group = 1): string[] =>
  Array.from(text.matchAll(re), (m) => m[group].trim());

const keysFromPom: Parser = (text) => matchAllGroup(text, /<artifactId>([^<]+)<\/artifactId>/g);
const keysFromGradle: Parser = (text) => matchAllGroup(text, /['"]([\w.-]+):([\w.-]+):[\w.-]+['"]/g, 2);

const keysFromRequirementsTxt: Parser = (text) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/[=<>~![; ]/)[0].trim().toLowerCase())
    .filter(Boolean);

const SPRING_DB_KEYS = ["postgresql", "mysql", "mongodb", "h2", "sqlite"] as const;
const keysFromSpringConfig: Parser = (text) => {
  const lower = text.toLowerCase();
  return SPRING_DB_KEYS.filter((db) => lower.includes(db));
};

const CANDIDATE_FILES: Record<string, Parser> = {
  "package.json": keysFromPackageJson,
  "client/package.json": keysFromPackageJson,
  "frontend/package.json": keysFromPackageJson,
  "server/package.json": keysFromPackageJson,
  "backend/package.json": keysFromPackageJson,
  "pom.xml": keysFromPom,
  "build.gradle": keysFromGradle,
  "build.gradle.kts": keysFromGradle,
  "requirements.txt": keysFromRequirementsTxt,
  "backend/requirements.txt": keysFromRequirementsTxt,
  "server/requirements.txt": keysFromRequirementsTxt,
  "application.properties": keysFromSpringConfig,
  "src/main/resources/application.properties": keysFromSpringConfig,
  "src/main/resources/application.yml": keysFromSpringConfig,
};

async function fetchRaw(repoName: string, branch: string, path: string): Promise<string | null> {
  try {
    const res = await fetch(rawFileUrl(repoName, branch, path));
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

export async function detectProjectTech(
  repoName: string,
  defaultBranch: string,
  prefetchedTree?: RepoTreeResponse | null,
): Promise<string[]> {
  const tree = prefetchedTree ?? (await getRepoTree(repoName, defaultBranch));
  const entries = Array.isArray(tree?.tree) ? tree.tree : [];
  if (!entries.length) return [];

  const found = new Set<string>();
  const lowerToOriginalPath = new Map<string, string>();

  for (const item of entries) {
    if (item.type !== "blob") continue;
    const lower = item.path.toLowerCase();
    lowerToOriginalPath.set(lower, item.path);

    if (lower === "dockerfile" || lower.endsWith("/dockerfile") || lower.includes("docker-compose")) found.add("docker");
    if (lower.startsWith(".github/workflows/")) found.add("github-actions");
    if (lower === "manage.py" || lower.endsWith("/manage.py")) found.add("django");
  }

  // Fetch only candidate manifest/config files confirmed to exist in the repo tree.
  await Promise.all(
    Object.entries(CANDIDATE_FILES).map(async ([candidate, parse]) => {
      const actualPath = lowerToOriginalPath.get(candidate);
      if (!actualPath) return;
      const text = await fetchRaw(repoName, defaultBranch, actualPath);
      if (text) parse(text).forEach((k) => found.add(k.toLowerCase()));
    }),
  );

  return [...found];
}
