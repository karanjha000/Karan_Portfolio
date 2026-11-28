import { useEffect, useState } from "react";
import type { LeadData } from "../components/VisitorConsent";

const DEDUP_KEY = "visitToken";
const DEDUP_WINDOW_MS = 60 * 60 * 1000; // 1 hour

function collectClientInfo() {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string };
  };
  return {
    userAgent:   nav.userAgent,
    language:    nav.language,
    platform:    nav.platform,
    cores:       nav.hardwareConcurrency ?? null,
    ram:         nav.deviceMemory ?? null,
    screen:      `${screen.width}x${screen.height}`,
    colorDepth:  screen.colorDepth,
    timezone:    Intl.DateTimeFormat().resolvedOptions().timeZone,
    connection:  nav.connection?.effectiveType ?? null,
    referrer:    document.referrer || "Direct",
  };
}

function isDuplicate() {
  try {
    const raw = localStorage.getItem(DEDUP_KEY);
    if (!raw) return false;
    return Date.now() - (JSON.parse(raw) as { ts: number }).ts < DEDUP_WINDOW_MS;
  } catch { return false; }
}

function markVisited() {
  try { localStorage.setItem(DEDUP_KEY, JSON.stringify({ ts: Date.now() })); } catch { /* ignore */ }
}

async function fireVisit(payload: object) {
  const ctrl = new AbortController();
  const tid = window.setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal,
    });
    if (res.ok) markVisited();
  } catch { /* best-effort */ } finally {
    window.clearTimeout(tid);
  }
}

export function useVisitorTracking() {
  const [showConsent, setShowConsent] = useState(false);
  const [clientInfo, setClientInfo] = useState<ReturnType<typeof collectClientInfo> | null>(null);

  useEffect(() => {
    if (isDuplicate()) return;
    setClientInfo(collectClientInfo());
    setShowConsent(true);
  }, []);

  const handleSubmit = (lead: LeadData) => {
    setShowConsent(false);
    if (lead.name || lead.email) {
      try { localStorage.setItem("visitorLead", JSON.stringify({ name: lead.name, email: lead.email })); } catch { /* ignore */ }
    }
    if (clientInfo) fireVisit({ ...clientInfo, lead, via: "form" });
  };

  const handleWhatsApp = () => {
    setShowConsent(false);
    // Fire a lightweight ping so you know someone chose WhatsApp
    if (clientInfo) fireVisit({ ...clientInfo, lead: null, via: "whatsapp" });
  };

  const handleDecline = () => setShowConsent(false);

  return { showConsent, handleSubmit, handleWhatsApp, handleDecline };
}
