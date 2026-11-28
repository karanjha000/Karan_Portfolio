import { useMemo } from "react";
import { BackgroundAnimation } from "./components/BackgroundAnimation";
import { HeroDashboard } from "./components/HeroDashboard";
import { Navbar } from "./components/Navbar";
import { PanelModal } from "./components/PanelModal";
import { VisitorConsent } from "./components/VisitorConsent";
import { usePanelNavigation } from "./hooks/usePanelNavigation";
import { usePortfolioData } from "./hooks/usePortfolioData";
import { useVisitorTracking } from "./hooks/useVisitorTracking";
import { useDynamicData } from "./hooks/useDynamicData";
import { buildSkillCatalog } from "./services/skillCatalog";

export function App() {
  const portfolio = usePortfolioData();
  const dynamic   = useDynamicData();
  const skillCatalog = useMemo(
    () => buildSkillCatalog(portfolio.projects, dynamic.skills),
    [portfolio.projects, dynamic.skills]
  );
  const { nav, setNav, showBack, openPanel, closePanel, goBack, openProjectDetail } =
    usePanelNavigation();
  const { showConsent, handleSubmit, handleWhatsApp, handleDecline } = useVisitorTracking();

  return (
    <>
      <div className="bg-grid" />
      <BackgroundAnimation dimmed={nav.type !== null} />
      <Navbar activePanel={nav.type} onOpenPanel={openPanel} />
      <HeroDashboard
        heroData={dynamic.profile}
        onOpenPanel={openPanel}
        projectsPreview={portfolio.projectsPreview}
        githubPreview={portfolio.githubPreview}
      />
      <PanelModal
        nav={nav}
        showBack={showBack}
        projects={portfolio.projects}
        projectsLoaded={portfolio.projectsLoaded}
        projectsError={portfolio.projectsError}
        skillCatalog={skillCatalog}
        ghData={portfolio.ghData}
        ghLoaded={portfolio.ghLoaded}
        contactMethods={dynamic.contact}
        experienceData={dynamic.experience}
        onClose={closePanel}
        onBack={goBack}
        onUpdateNav={setNav}
        onOpenProjectDetail={openProjectDetail}
      />
      {showConsent && (
        <VisitorConsent
          onSubmit={handleSubmit}
          onWhatsApp={handleWhatsApp}
          onDecline={handleDecline}
        />
      )}
    </>
  );
}
