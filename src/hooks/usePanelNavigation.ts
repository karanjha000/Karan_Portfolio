import { useCallback, useEffect, useState } from "react";
import type { PanelType } from "../types/portfolio";

export interface PanelNavState {
  type: PanelType | null;
  level: "overview" | "detail";
  selected: string | null;
  imgIndex: number;
  skillsLevel: "overview" | "category" | "skill";
  selectedCategory: string | null;
  selectedSkillKey: string | null;
}

const INITIAL_STATE: PanelNavState = {
  type: null,
  level: "overview",
  selected: null,
  imgIndex: 0,
  skillsLevel: "overview",
  selectedCategory: null,
  selectedSkillKey: null,
};

export function usePanelNavigation() {
  const [nav, setNav] = useState<PanelNavState>(INITIAL_STATE);

  const openPanel = useCallback((type: PanelType) => {
    setNav({ ...INITIAL_STATE, type });
  }, []);

  const closePanel = useCallback(() => {
    setNav((prev) => ({ ...prev, type: null }));
  }, []);

  const goBack = useCallback(() => {
    setNav((prev) => {
      if (prev.type === "skills") {
        if (prev.skillsLevel === "skill") {
          return { ...prev, skillsLevel: "category", selectedSkillKey: null };
        }
        return { ...prev, skillsLevel: "overview", selectedCategory: null };
      }
      return { ...prev, level: "overview", selected: null };
    });
  }, []);

  const openProjectDetail = useCallback((projectId: string) => {
    setNav({ ...INITIAL_STATE, type: "projects", level: "detail", selected: projectId });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePanel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closePanel]);

  const showBack =
    nav.type === "skills" ? nav.skillsLevel !== "overview" : nav.level !== "overview";

  return {
    nav,
    setNav,
    showBack,
    openPanel,
    closePanel,
    goBack,
    openProjectDetail,
  };
}
