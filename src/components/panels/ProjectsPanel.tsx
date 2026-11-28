import { useEffect, useState } from "react";
import {
  getStaticHtmlPreviewUrl,
  isStaticHtmlEligible,
  isWebPreviewEligible,
  requestBackendPreview,
  runWebPreview,
} from "../../services/previewService";
import type { ProjectItem } from "../../types/portfolio";

interface ProjectsPanelProps {
  projects: ProjectItem[];
  loaded: boolean;
  error: boolean;
  level: "overview" | "detail";
  selectedId: string | null;
  imgIndex: number;
  onSelectProject: (id: string) => void;
  onStepImage: (delta: number, total: number) => void;
  onFallbackOverview: () => void;
}

type PreviewState =
  | { status: "idle" }
  | { status: "loading"; stage: string }
  | { status: "ready"; url: string }
  | { status: "error"; message: string };

export function ProjectsPanel({
  projects,
  loaded,
  error,
  level,
  selectedId,
  imgIndex,
  onSelectProject,
  onStepImage,
  onFallbackOverview,
}: ProjectsPanelProps) {
  const [preview, setPreview] = useState<PreviewState>({ status: "idle" });

  useEffect(() => {
    setPreview({ status: "idle" });
  }, [selectedId, level]);

  if (level === "overview") {
    if (!loaded) return <p className="panel-note">Loading projects from GitHub…</p>;
    if (error) return <p className="panel-note">Unable to load projects from GitHub right now. Please try again shortly.</p>;
    if (!projects.length) return <p className="panel-note">No public repositories found.</p>;

    return (
      <div className="project-grid">
        {projects.map((p) => {
          const meta = [p.language, p.stars ? `★ ${p.stars}` : null].filter(Boolean).join(" · ");
          return (
            <div key={p.id} className="project-tile" onClick={() => onSelectProject(p.id)}>
              <div className="thumb">{p.title.toUpperCase()}</div>
              <div className="tile-body">
                <h3>{p.title}</h3>
                <p>{p.shortDesc}</p>
                {meta && <p className="tile-meta">{meta}</p>}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const project = projects.find((x) => x.id === selectedId);
  if (!project) {
    onFallbackOverview();
    return null;
  }

  const metaLine = [
    project.stars ? `★ ${project.stars} stars` : null,
    project.forks ? `${project.forks} forks` : null,
    project.updated ? `updated ${new Date(project.updated).toLocaleDateString()}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  async function handleRunPreview(target: ProjectItem) {
    const onStage = (stage: string) => setPreview({ status: "loading", stage });
    try {
      let url: string;
      if (isStaticHtmlEligible(target)) {
        onStage("Loading live preview…");
        url = await getStaticHtmlPreviewUrl(target);
      } else if (isWebPreviewEligible(target)) {
        url = await runWebPreview(target, { onStage });
      } else {
        url = await requestBackendPreview(target, { onStage });
      }
      setPreview({ status: "ready", url });
    } catch (err) {
      setPreview({
        status: "error",
        message: err instanceof Error && err.message ? err.message : "This project couldn't be previewed automatically.",
      });
    }
  }

  return (
    <>
      {project.images.length ? (
        <div className="detail-image-nav">
          {project.images.length > 1 && (
            <button
              type="button"
              className="nav-arrow prev"
              onClick={() => onStepImage(-1, project.images.length)}
              aria-label="Previous screenshot"
            >
              ‹
            </button>
          )}
          <img src={project.images[imgIndex]} alt={`${project.title} screenshot`} />
          {project.images.length > 1 && (
            <button
              type="button"
              className="nav-arrow next"
              onClick={() => onStepImage(1, project.images.length)}
              aria-label="Next screenshot"
            >
              ›
            </button>
          )}
        </div>
      ) : (
        <div className="detail-image-nav placeholder">{project.title.toUpperCase()}</div>
      )}

      <div className="detail-tags">
        {project.tags.map((tag) => (
          <span key={tag} className="skill-pill">
            {tag}
          </span>
        ))}
      </div>

      {metaLine && <p className="panel-meta-mono">{metaLine}</p>}
      <p className="detail-desc">{project.fullDesc}</p>

      <div className="cta-row">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => handleRunPreview(project)}>
          Preview
        </button>
        {project.liveUrl && (
          <a className="btn btn-outline btn-sm" href={project.liveUrl} target="_blank" rel="noreferrer">
            Live Demo
          </a>
        )}
        <a className="btn btn-primary btn-sm" href={project.github} target="_blank" rel="noreferrer">
          View on GitHub
        </a>
      </div>

      {preview.status === "loading" && <p className="preview-stage-msg">{preview.stage}</p>}
      {preview.status === "ready" && (
        <div className="preview-frame-card">
          <div className="preview-frame-header">● Preview Running</div>
          <iframe src={preview.url} title={`${project.title} live preview`} className="preview-frame" />
        </div>
      )}
      {preview.status === "error" && (
        <div className="preview-error-card">
          <p className="preview-error-title">● Preview unavailable</p>
          <p className="preview-error-msg">{preview.message} Use View on GitHub in the meantime.</p>
        </div>
      )}
    </>
  );
}
