import { PANEL_EYEBROWS } from "../data/profile";
import type { PanelNavState } from "../hooks/usePanelNavigation";
import type { ContactMethod, ExperienceData, GithubActivityData, ProjectItem, SkillCatalog } from "../types/portfolio";
import { ContactPanel } from "./panels/ContactPanel";
import { EducationPanel } from "./panels/EducationPanel";
import { ExperiencePanel } from "./panels/ExperiencePanel";
import { GetInTouchPanel } from "./panels/GetInTouchPanel";
import { GithubPanel } from "./panels/GithubPanel";
import { ProjectsPanel } from "./panels/ProjectsPanel";
import { ResumeViewerPanel } from "./panels/ResumeViewerPanel";
import { getSkillsPanelTitle, SkillsPanel } from "./panels/SkillsPanel";

interface PanelModalProps {
  nav: PanelNavState;
  showBack: boolean;
  projects: ProjectItem[];
  projectsLoaded: boolean;
  projectsError: boolean;
  skillCatalog: SkillCatalog;
  ghData: GithubActivityData;
  ghLoaded: boolean;
  contactMethods: ContactMethod[];
  experienceData: ExperienceData;
  onClose: () => void;
  onBack: () => void;
  onUpdateNav: React.Dispatch<React.SetStateAction<PanelNavState>>;
  onOpenProjectDetail: (projectId: string) => void;
}

function resolveTitle(nav: PanelNavState, projects: ProjectItem[], skillCatalog: SkillCatalog): string {
  switch (nav.type) {
    case "skills":
      return getSkillsPanelTitle(nav, skillCatalog);
    case "experience":
      return "Experience";
    case "education":
      return "Education";
    case "contact":
      return "Contact";
    case "getintouch":
      return "Get in Touch";
    case "resumeview":
      return "Resume";
    case "github":
      return nav.level === "overview" ? "GitHub Activity" : "Detailed Activity";
    case "projects":
      if (nav.level === "detail") {
        return projects.find((p) => p.id === nav.selected)?.title || "Projects";
      }
      return "Projects";
    default:
      return "";
  }
}

export function PanelModal({
  nav,
  showBack,
  projects,
  projectsLoaded,
  projectsError,
  skillCatalog,
  ghData,
  ghLoaded,
  contactMethods,
  experienceData,
  onClose,
  onBack,
  onUpdateNav,
  onOpenProjectDetail,
}: PanelModalProps) {
  const isOpen = nav.type !== null;
  const title = resolveTitle(nav, projects, skillCatalog);
  const eyebrow = nav.type ? PANEL_EYEBROWS[nav.type] : "";

  return (
    <div
      className={`panel-overlay${isOpen ? " open" : ""}`}
      id="panelOverlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="panel-box" role="dialog" aria-modal="true" aria-labelledby="panelTitle">
        <div className="panel-header">
          <button
            type="button"
            className={`panel-back${showBack ? " show" : ""}`}
            aria-label="Back"
            onClick={onBack}
          >
            ←
          </button>
          <div className="panel-title-wrap">
            <span className="panel-eyebrow">{eyebrow}</span>
            <h2 id="panelTitle">{title}</h2>
          </div>
          <button type="button" className="panel-close" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="panel-body">
          {nav.type === "skills" && (
            <SkillsPanel
              nav={nav}
              skillCatalog={skillCatalog}
              projects={projects}
              onSelectCategory={(cat) =>
                onUpdateNav((prev) => ({ ...prev, skillsLevel: "category", selectedCategory: cat }))
              }
              onSelectSkill={(key) =>
                onUpdateNav((prev) => ({ ...prev, skillsLevel: "skill", selectedSkillKey: key }))
              }
              onOpenProject={onOpenProjectDetail}
            />
          )}
          {nav.type === "experience" && (
            <ExperiencePanel data={experienceData} projects={projects} onOpenProject={onOpenProjectDetail} />
          )}
          {nav.type === "education" && <EducationPanel />}
          {nav.type === "contact" && <ContactPanel methods={contactMethods} />}
          {nav.type === "getintouch" && <GetInTouchPanel />}
          {nav.type === "resumeview" && <ResumeViewerPanel />}
          {nav.type === "github" && (
            <GithubPanel
              ghData={ghData}
              ghLoaded={ghLoaded}
              level={nav.level}
              onViewDetail={() => onUpdateNav((prev) => ({ ...prev, level: "detail" }))}
            />
          )}
          {nav.type === "projects" && (
            <ProjectsPanel
              projects={projects}
              loaded={projectsLoaded}
              error={projectsError}
              level={nav.level}
              selectedId={nav.selected}
              imgIndex={nav.imgIndex}
              onSelectProject={(id) =>
                onUpdateNav((prev) => ({ ...prev, level: "detail", selected: id, imgIndex: 0 }))
              }
              onStepImage={(delta, total) =>
                onUpdateNav((prev) => ({
                  ...prev,
                  imgIndex: (prev.imgIndex + delta + total) % total,
                }))
              }
              onFallbackOverview={() =>
                onUpdateNav((prev) => ({ ...prev, level: "overview", selected: null }))
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}
