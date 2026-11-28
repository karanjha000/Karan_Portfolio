import { DASHBOARD_TILES, HERO_DATA } from "../data/profile";
import type { PanelType } from "../types/portfolio";

interface HeroDashboardProps {
  heroData: typeof HERO_DATA;
  onOpenPanel: (panel: PanelType) => void;
  projectsPreview: string | null;
  githubPreview: string | null;
}

export function HeroDashboard({ heroData, onOpenPanel, projectsPreview, githubPreview }: HeroDashboardProps) {
  const previewOverrides: Partial<Record<PanelType, string | null>> = {
    projects: projectsPreview,
    github: githubPreview,
  };

  return (
    <main className="dashboard">
      <div className="hero-content">
        <p className="eyebrow">{heroData.eyebrow}</p>
        <h1>{heroData.name}</h1>
        <p className="role-line">{heroData.role}</p>
        <p className="tagline">{heroData.tagline}</p>
        <p className="about-blurb">{heroData.about}</p>
        <div className="cta-group">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onOpenPanel(heroData.primaryCta.panel)}
          >
            {heroData.primaryCta.label}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => onOpenPanel(heroData.secondaryCta.panel)}
          >
            {heroData.secondaryCta.label}
          </button>
        </div>
        <p className="quick-stack">
          {heroData.quickStack.map((tech) => (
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
