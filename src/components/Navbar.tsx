import { useState } from "react";
import { BRAND, NAV_ITEMS, RESUME_CONFIG } from "../data/profile";
import type { PanelType } from "../types/portfolio";

interface NavbarProps {
  activePanel: PanelType | null;
  onOpenPanel: (panel: PanelType) => void;
}

export function Navbar({ activePanel, onOpenPanel }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSelect = (panel: PanelType) => {
    setMenuOpen(false);
    onOpenPanel(panel);
  };

  return (
    <header role="banner">
      <nav aria-label="Main navigation">
        <div className="logo">
          {BRAND.first}
          <span className="dot">.</span>
          {BRAND.last}
        </div>
        <div className="nav-actions">
          <ul className={`nav-links${menuOpen ? " active" : ""}`} id="navLinks">
            {NAV_ITEMS.map((item) => (
              <li key={item.panel}>
                <button
                  type="button"
                  className={`nav-btn${activePanel === item.panel ? " active" : ""}`}
                  onClick={() => handleSelect(item.panel)}
                >
                  {item.label}
                </button>
              </li>
            ))}
            <li>
              <a
                className="nav-resume"
                href={RESUME_CONFIG.url}
                download
                onClick={() => setMenuOpen(false)}
              >
                {RESUME_CONFIG.downloadLabel}
              </a>
            </li>
          </ul>
          <button
            type="button"
            className="hamburger"
            id="hamburger"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>
    </header>
  );
}
