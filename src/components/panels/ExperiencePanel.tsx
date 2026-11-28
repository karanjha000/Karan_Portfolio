import { experienceData } from "../../data/experience";
import type { ProjectItem } from "../../types/portfolio";

interface ExperiencePanelProps {
  projects: ProjectItem[];
  onOpenProject: (projectId: string) => void;
}

export function ExperiencePanel({ projects, onOpenProject }: ExperiencePanelProps) {
  const { organization, duration, focusAreas, project } = experienceData;
  const linkedProject = projects.some((p) => p.id === project.repoId);

  const summaryRows = [
    ["Organization", organization],
    ["Duration", duration],
    ["Focus Areas", focusAreas.join(" & ")],
  ];

  const projectRows = [
    ["Project", project.name],
    ["Type", project.type],
    ["Role", project.role],
  ];

  return (
    <>
      {summaryRows.map(([label, value]) => (
        <div key={label} className="edu-row">
          <span className="edu-label">{label}</span>
          <span className="edu-value">{value}</span>
        </div>
      ))}

      <p className="gh-section-label">Project Under This Training</p>

      {projectRows.map(([label, value]) => (
        <div key={label} className="edu-row">
          <span className="edu-label">{label}</span>
          <span className="edu-value">{value}</span>
        </div>
      ))}

      <p className="exp-note">{project.note}</p>
      {linkedProject && (
        <button
          type="button"
          className="btn btn-outline btn-sm exp-action"
          onClick={() => onOpenProject(project.repoId)}
        >
          View {project.name} Project
        </button>
      )}
    </>
  );
}
