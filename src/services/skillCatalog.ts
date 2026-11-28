import { skillsData } from "../data/skills";
import { SKILL_DETAILS, TECH_INFO } from "../data/techCatalog";
import type { ProjectItem, SkillCatalog, SkillCategory } from "../types/portfolio";

function resolveTech(raw: string) {
  return TECH_INFO[raw.trim().toLowerCase().replace(/\s+/g, "-")] ?? null;
}

export function buildSkillCatalog(
  projects: ProjectItem[],
  customSkills: Partial<Record<SkillCategory, string[]>> = skillsData
): SkillCatalog {
  const catalog: SkillCatalog = {};

  function addSkill(name: string, category: SkillCategory, projectId: string | null, source: "resume" | "github") {
    const key = name.toLowerCase();
    if (!catalog[key]) {
      catalog[key] = { name, category, source, projectIds: new Set(), details: SKILL_DETAILS[key] || null };
    }
    if (source === "github" && catalog[key].source === "resume") {
      catalog[key].source = "both";
    }
    if (projectId) catalog[key].projectIds.add(projectId);
  }

  (Object.entries(customSkills) as [SkillCategory, string[]][]).forEach(([cat, list]) => {
    list?.forEach((skill) => addSkill(skill, cat, null, "resume"));
  });

  projects.forEach((project) => {
    project.tags.forEach((tag) => {
      const resolved = resolveTech(tag);
      if (resolved) addSkill(resolved.name, resolved.category, project.id, "github");
    });
  });

  return catalog;
}
