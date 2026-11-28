import { useEffect, useState } from "react";
import { HERO_DATA, CONTACT_METHODS } from "../data/profile";
import { experienceData } from "../data/experience";
import { skillsData } from "../data/skills";
import type { SkillCategory } from "../types/portfolio";

export interface DynamicPortfolioData {
  profile:    typeof HERO_DATA;
  contact:    typeof CONTACT_METHODS;
  experience: typeof experienceData;
  skills:     Partial<Record<SkillCategory, string[]>>;
  ready:      boolean;
}

const GIST_URL = import.meta.env.VITE_PORTFOLIO_GIST_RAW_URL as string | undefined;

/** Fetches the gist JSON and merges it with static defaults.
 *  Falls back to static data silently if fetch fails or env var is not set. */
export function useDynamicData(): DynamicPortfolioData {
  const [data, setData] = useState<DynamicPortfolioData>({
    profile:    HERO_DATA,
    contact:    CONTACT_METHODS,
    experience: experienceData,
    skills:     skillsData,
    ready:      !GIST_URL,
  });

  useEffect(() => {
    if (!GIST_URL) return;
    const ctrl = new AbortController();
    fetch(`${GIST_URL}?t=${Date.now()}`, { signal: ctrl.signal })
      .then(r => r.json())
      .then(json => {
        setData({
          profile:    { ...HERO_DATA, ...(json.profile ?? {}) },
          contact:    json.contact?.length ? json.contact : CONTACT_METHODS,
          experience: json.experience?.organization ? json.experience : experienceData,
          skills:     json.skills && typeof json.skills === "object" ? json.skills : skillsData,
          ready:      true,
        });
      })
      .catch(() => setData(d => ({ ...d, ready: true })));
    return () => ctrl.abort();
  }, []);

  return data;
}
