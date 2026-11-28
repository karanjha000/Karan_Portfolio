import { DASHBOARD_TILES, HERO_DATA } from "../data/profile";
import type { PanelType } from "../types/portfolio";

interface HeroDashboardProps {
  onOpenPanel: (panel: PanelType) => void;
  projectsPreview: string | null;
  githubPreview: string | null;
}

export function HeroDashboard({ onOpenPanel, projectsPreview, githubPreview }: HeroDashboardProps) {
  const previewOverrides: Partial<Record<PanelType, string | null>> = {
    projects: projectsPreview,
    github: githubPreview,
  };

  return (
    <main className="dashboard">
      <div className="hero-content">
        <p className="eyebrow">{HERO_DATA.eyebrow}</p>
        <h1>{HERO_DATA.name}</h1>
        <p className="role-line">{HERO_DATA.role}</p>
        <p className="tagline">{HERO_DATA.tagline}</p>
        <p className="about-blurb">{HERO_DATA.about}</p>
        <div className="cta-group">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenPanel(HERO_DATA.primaryCta.panel)}
          >
            {HERO_DATA.primaryCta.label}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onOpenPanel(HERO_DATA.secondaryCta.panel)}
          >
            {HERO_DATA.secondaryCta.label}
          </button>
        </div>
        <p className="quick-stack">
          {HERO_DATA.quickStack.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </p>
      </div>

      <div className="tile-grid">
        {DASHBOARD_TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="tile"
            onClick={() => onOpenPanel(tile.id)}
          >
            <span className="tile-icon">{tile.eyebrow}</span>
            <span className="tile-title">{tile.title}</span>
            <span className="tile-preview">{previewOverrides[tile.id] ?? tile.defaultPreview}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
