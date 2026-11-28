import { JS_STACK_TAGS } from "../data/techCatalog";
import type { ProjectItem } from "../types/portfolio";
import { getRepoTree, rawFileUrl } from "./githubApi";
import { safeExternalUrl } from "./url";

interface WebContainerMount {
  [name: string]: { file: { contents: string } } | { directory: WebContainerMount };
}

interface WebContainerInstance {
  mount(tree: WebContainerMount): Promise<void>;
  spawn(cmd: string, args: string[]): Promise<{ exit: Promise<number> }>;
  on(event: "server-ready", cb: (port: number, url: string) => void): () => void;
}

let webcontainerInstance: WebContainerInstance | null = null;

export const isWebPreviewEligible = (project: ProjectItem) =>
  project.tags.some((t) => JS_STACK_TAGS.includes(t));

export function isStaticHtmlEligible(project: ProjectItem): boolean {
  const hasFramework = isWebPreviewEligible(project);
  const hasMarkup = project.tags.includes("HTML") || project.tags.includes("CSS");
  return hasMarkup && !hasFramework;
}

export async function getStaticHtmlPreviewUrl(project: ProjectItem): Promise<string> {
  const tree = await getRepoTree(project.id, project.defaultBranch);
  if (!tree || !Array.isArray(tree.tree)) {
    throw new Error("Could not read this repository's file tree.");
  }

  const candidates = tree.tree
    .filter((e) => e.type === "blob" && /(^|\/)index\.html$/i.test(e.path))
    .sort((a, b) => a.path.split("/").length - b.path.split("/").length);

  if (!candidates.length) {
    throw new Error("No index.html found in this repository.");
  }

  const rawUrl = rawFileUrl(project.id, project.defaultBranch, candidates[0].path);
  return `https://htmlpreview.github.io/?${rawUrl}`;
}

async function loadWebContainerSDK() {
  return (await import(/* @vite-ignore */ "https://esm.sh/@webcontainer/api@1.3.0")) as {
    WebContainer: { boot(): Promise<WebContainerInstance> };
  };
}

async function fetchRepoAsFileTree(
  project: ProjectItem,
  onProgress?: (done: number, total: number) => void,
): Promise<WebContainerMount> {
  const tree = await getRepoTree(project.id, project.defaultBranch);
  if (!tree || !Array.isArray(tree.tree)) {
    throw new Error("Could not read this repository's file tree.");
  }

  const files = tree.tree.filter((e) => e.type === "blob");
  const MAX_FILES = 300;
  if (files.length > MAX_FILES) {
    throw new Error(`This repository has ${files.length} files — too large for an in-browser preview (limit ${MAX_FILES}).`);
  }

  const eligible = files.filter(
    (e) =>
      !/^(\.git|node_modules|dist|build)\//.test(e.path) &&
      !/\.(png|jpe?g|gif|ico|pdf|zip|jar|class)$/i.test(e.path),
  );

  const fileTree: WebContainerMount = {};
  let done = 0;
  let cursor = 0;
  const CONCURRENCY = 8;

  async function worker() {
    while (cursor < eligible.length) {
      const entry = eligible[cursor++];
      const res = await fetch(rawFileUrl(project.id, project.defaultBranch, entry.path));
      if (!res.ok) continue;
      const contents = await res.text();

      const parts = entry.path.split("/");
      let node = fileTree;
      parts.forEach((part, idx) => {
        if (idx === parts.length - 1) {
          node[part] = { file: { contents } };
        } else {
          node[part] = node[part] || { directory: {} };
          node = (node[part] as { directory: WebContainerMount }).directory;
        }
      });

      done++;
      onProgress?.(done, files.length);
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, eligible.length) }, worker));
  return fileTree;
}

function detectStartCommand(fileTree: WebContainerMount): [string, string[]] | null {
  const pkg = fileTree["package.json"];
  if (!pkg || !("file" in pkg)) return null;
  try {
    const parsed = JSON.parse(pkg.file.contents) as { scripts?: Record<string, string> };
    if (parsed.scripts?.dev) return ["npm", ["run", "dev"]];
    if (parsed.scripts?.start) return ["npm", ["start"]];
    return null;
  } catch {
    return null;
  }
}

export async function runWebPreview(
  project: ProjectItem,
  { onStage }: { onStage?: (stage: string) => void } = {},
): Promise<string> {
  onStage?.("Fetching repository files…");
  const fileTree = await fetchRepoAsFileTree(project, (done, total) => {
    onStage?.(`Fetching repository files… (${done}/${total})`);
  });

  const startCommand = detectStartCommand(fileTree);
  if (!startCommand) {
    throw new Error('Could not detect a start script (expected "dev" or "start" in package.json).');
  }

  onStage?.("Booting isolated browser sandbox…");
  const { WebContainer } = await loadWebContainerSDK();
  webcontainerInstance ??= await WebContainer.boot();
  await webcontainerInstance.mount(fileTree);

  onStage?.("Installing dependencies…");
  const install = await webcontainerInstance.spawn("npm", ["install"]);
  if ((await install.exit) !== 0) {
    throw new Error("Dependency installation failed inside the sandbox.");
  }

  onStage?.("Starting the application…");
  const [cmd, args] = startCommand;
  await webcontainerInstance.spawn(cmd, args);

  return new Promise((resolve) => {
    const unsubscribe = webcontainerInstance!.on("server-ready", (_port, url) => {
      unsubscribe?.();
      resolve(url);
    });
  });
}

export async function requestBackendPreview(
  project: ProjectItem,
  { onStage }: { onStage?: (stage: string) => void } = {},
): Promise<string> {
  onStage?.("Requesting a preview session…");
  const res = await fetch("/api/preview/start", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ repo: project.id, github: project.github }),
  });

  if (res.status === 501) {
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message || "Preview backend is not yet configured for this project's stack.");
  }
  if (!res.ok) {
    throw new Error("Preview request failed.");
  }

  const data = (await res.json()) as { previewUrl?: string };
  const valid = safeExternalUrl(data.previewUrl);
  if (!valid) throw new Error("Invalid preview URL returned by server.");
  return valid;
}
