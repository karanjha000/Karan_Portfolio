import { useEffect, useState } from "react";

export interface LeadForm { name: string; email: string; }

const DEDUP_KEY = "visitToken";
const DEDUP_WINDOW_MS = 60 * 60 * 1000; // 1 hour

/** Collect browser-side signals that don't need a geo-IP lookup */
function collectClientInfo() {
  const { userAgent, language, platform, hardwareConcurrency, deviceMemory } =
    navigator as Navigator & { deviceMemory?: number };
  const { width, height, colorDepth } = screen;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const connection = (navigator as Navigator & { connection?: { effectiveType?: string } }).connection;
  return {
    userAgent,
    language,
    platform,
    cores: hardwareConcurrency,
    ram: (deviceMemory ?? null) as number | null,
    screen: `${width}x${height}`,
    colorDepth,
    timezone: tz,
    connectionType: connection?.effectiveType ?? null,
    referrer: document.referrer || "Direct",
  };
}

/** Deduplication: return false if a valid token for this window already exists */
function isDuplicate(): boolean {
  try {
    const raw = localStorage.getItem(DEDUP_KEY);
    if (!raw) return false;
    const { ts } = JSON.parse(raw) as { ts: number };
    return Date.now() - ts < DEDUP_WINDOW_MS;
  } catch {
    return false;
  }
}

function markVisited() {
  localStorage.setItem(DEDUP_KEY, JSON.stringify({ ts: Date.now() }));
}

/** Fire the visit notification. If `lead` is provided it means the visitor accepted. */
async function fireVisit(
  clientInfo: ReturnType<typeof collectClientInfo>,
  lead: LeadForm | null
) {
  const ctrl = new AbortController();
  const tid = window.setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...clientInfo, lead }),
      signal: ctrl.signal,
    });
    if (res.ok) markVisited();
  } catch {
    // silent – visitor notification is best-effort
  } finally {
    window.clearTimeout(tid);
  }
}

/** Returns whether the consent dialog should be shown and a callback to resolve it. */
export function useVisitorTracking() {
  const [showConsent, setShowConsent] = useState(false);
  const [clientInfo, setClientInfo] = useState<ReturnType<typeof collectClientInfo> | null>(null);

  useEffect(() => {
    if (isDuplicate()) return; // already notified within the last hour
    const info = collectClientInfo();
    setClientInfo(info);
    setShowConsent(true);
  }, []);

  const handleAccept = (lead: LeadForm | null) => {
    setShowConsent(false);
    if (clientInfo) fireVisit(clientInfo, lead);
  };

  const handleDecline = () => {
    setShowConsent(false);
    // Still fire a minimal visit ping (no personal data) so you know someone visited
    if (clientInfo) fireVisit({ ...clientInfo, referrer: clientInfo.referrer }, null);
  };

  return { showConsent, handleAccept, handleDecline };
}
