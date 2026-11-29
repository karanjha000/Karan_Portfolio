import { useState } from "react";
import { HERO_DATA, CONTACT_METHODS } from "../data/profile";
import { experienceData } from "../data/experience";
import { skillsData } from "../data/skills";
import type { SkillCategory } from "../types/portfolio";

export interface DynamicPortfolioData {
  profile: typeof HERO_DATA;
  contact: typeof CONTACT_METHODS;
  experience: typeof experienceData;
  skills: Partial<Record<SkillCategory, string[]>>;
  ready: boolean;
}

/** Returns static portfolio data. No external Gist fetching. */
export function useDynamicData(): DynamicPortfolioData {
  const [data] = useState<DynamicPortfolioData>({
    profile: HERO_DATA,
    contact: CONTACT_METHODS,
    experience: experienceData,
    skills: skillsData,
    ready: true,
  });
  return data;
}
