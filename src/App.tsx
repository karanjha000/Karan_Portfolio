import { BackgroundAnimation } from "./components/BackgroundAnimation";
import { HeroDashboard } from "./components/HeroDashboard";
import { Navbar } from "./components/Navbar";
import { PanelModal } from "./components/PanelModal";
import { usePanelNavigation } from "./hooks/usePanelNavigation";
import { usePortfolioData } from "./hooks/usePortfolioData";

export function App() {
  const portfolio = usePortfolioData();
  const { nav, setNav, showBack, openPanel, closePanel, goBack, openProjectDetail } =
    usePanelNavigation();

  return (
    <>
      <div className="bg-grid" />
      <BackgroundAnimation dimmed={nav.type !== null} />
      <Navbar activePanel={nav.type} onOpenPanel={openPanel} />
      <HeroDashboard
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
        skillCatalog={portfolio.skillCatalog}
        ghData={portfolio.ghData}
        ghLoaded={portfolio.ghLoaded}
        onClose={closePanel}
        onBack={goBack}
        onUpdateNav={setNav}
        onOpenProjectDetail={openProjectDetail}
      />
    </>
  );
}
