import { useMemo } from "react";
import { CATEGORY_ORDER } from "../../data/techCatalog";
import type { PanelNavState } from "../../hooks/usePanelNavigation";
import type { ProjectItem, SkillCatalog, SkillCategory, SkillEntry } from "../../types/portfolio";

interface SkillsPanelProps {
  nav: PanelNavState;
  skillCatalog: SkillCatalog;
  projects: ProjectItem[];
  onSelectCategory: (cat: string) => void;
  onSelectSkill: (key: string) => void;
  onOpenProject: (projectId: string) => void;
}

export function getSkillsPanelTitle(nav: PanelNavState, skillCatalog: SkillCatalog): string {
  if (nav.skillsLevel === "category") return nav.selectedCategory || "Skills";
  if (nav.skillsLevel === "skill") {
    return (nav.selectedSkillKey && skillCatalog[nav.selectedSkillKey]?.name) || "Skill";
  }
  return "Skills";
}

export function SkillsPanel({
  nav,
  skillCatalog,
  projects,
  onSelectCategory,
  onSelectSkill,
  onOpenProject,
}: SkillsPanelProps) {
  const groups = useMemo(() => {
    const map: Record<string, SkillEntry[]> = {};
    Object.values(skillCatalog).forEach((s) => {
      (map[s.category] ??= []).push(s);
    });
    return map;
  }, [skillCatalog]);

  const sortedCategories = useMemo(
    () =>
      Object.keys(groups).sort((a, b) => {
        const ia = CATEGORY_ORDER.indexOf(a as SkillCategory);
        const ib = CATEGORY_ORDER.indexOf(b as SkillCategory);
        if (ia === -1 && ib === -1) return a.localeCompare(b);
        if (ia === -1) return 1;
        if (ib === -1) return -1;
        return ia - ib;
      }),
    [groups],
  );

  if (nav.skillsLevel === "overview") {
    return (
      <div className="category-grid">
        {sortedCategories.map((cat) => (
          <div key={cat} className="category-tile" onClick={() => onSelectCategory(cat)}>
            <div className="cat-name">{cat}</div>
            <div className="cat-count">{groups[cat].length} technologies</div>
          </div>
        ))}
      </div>
    );
  }

  if (nav.skillsLevel === "category") {
    const skills = (nav.selectedCategory && groups[nav.selectedCategory]) || [];
    return (
      <div className="skill-vertical-list">
        {skills.map((s) => {
          const count = s.projectIds.size;
          const key = s.name.toLowerCase();
          return (
            <div
              key={key}
              className={`skill-vertical-item${count ? " clickable" : ""}`}
              onClick={count ? () => onSelectSkill(key) : undefined}
            >
              <span className="skill-dash">—</span>
              <span className="skill-name">{s.name}</span>
              {count > 0 && (
                <span className="skill-count-badge">
                  {count} project{count === 1 ? "" : "s"}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  const skill = nav.selectedSkillKey ? skillCatalog[nav.selectedSkillKey] : undefined;
  if (!skill) {
    return <p className="panel-subnote">Skill not found.</p>;
  }

  const projectRows = [...skill.projectIds]
    .map((id) => projects.find((p) => p.id === id))
    .filter((p): p is ProjectItem => Boolean(p));

  return (
    <>
      <p className="skill-detail-meta">
        {skill.category} · {projectRows.length} project{projectRows.length === 1 ? "" : "s"} using this
      </p>
      {skill.details && (
        <div className="skill-detail-tags">
          {skill.details.map((detail) => (
            <span key={detail} className="skill-pill">
              {detail}
            </span>
          ))}
        </div>
      )}
      <div className="skill-vertical-list">
        {projectRows.length ? (
          projectRows.map((p) => (
            <div key={p.id} className="skill-vertical-item clickable" onClick={() => onOpenProject(p.id)}>
              <span className="skill-dash">→</span>
              <span className="skill-name">{p.title}</span>
            </div>
          ))
        ) : (
          <p className="panel-subnote">No detected project usage yet.</p>
        )}
      </div>
    </>
  );
}
