import { useEffect, useState } from "react";

const DEDUP_KEY = "visitToken";
const DEDUP_WINDOW_MS = 60 * 60 * 1000; // 1 hour

/** Collect everything the browser exposes without asking the user anything. */
function collectClientInfo() {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; downlink?: number; rtt?: number };
    getBattery?: () => Promise<{ level: number; charging: boolean }>;
  };

  return {
    userAgent:      nav.userAgent,
    language:       nav.language,
    languages:      nav.languages?.join(", ") ?? null,
    platform:       nav.platform,
    cores:          nav.hardwareConcurrency ?? null,
    ram:            nav.deviceMemory ?? null,            // GB, may be undefined
    cookiesEnabled: nav.cookieEnabled,
    doNotTrack:     nav.doNotTrack,                      // user's DNT preference (noted but we still respect consent)
    screen:         `${screen.width}x${screen.height}`,
    viewportW:      window.innerWidth,
    viewportH:      window.innerHeight,
    colorDepth:     screen.colorDepth,
    pixelRatio:     window.devicePixelRatio,
    timezone:       Intl.DateTimeFormat().resolvedOptions().timeZone,
    timezoneOffset: new Date().getTimezoneOffset(),
    touchPoints:    nav.maxTouchPoints,
    connectionType: nav.connection?.effectiveType ?? null,
    downlink:       nav.connection?.downlink ?? null,
    rtt:            nav.connection?.rtt ?? null,
    referrer:       document.referrer || "Direct",
    pageTitle:      document.title,
    // Canvas fingerprint — unique per GPU/driver combination
    canvasHash:     getCanvasFingerprint(),
  };
}

function getCanvasFingerprint(): string {
  try {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d");
    if (!ctx) return "unavailable";
    ctx.textBaseline = "alphabetic";
    ctx.font = "14px Arial";
    ctx.fillStyle = "#f60";
    ctx.fillRect(0, 0, 60, 20);
    ctx.fillStyle = "#069";
    ctx.fillText("kj🔍", 2, 15);
    // Simple hash of the data URL
    const data = c.toDataURL();
    let h = 0;
    for (let i = 0; i < data.length; i++) h = (Math.imul(31, h) + data.charCodeAt(i)) | 0;
    return String(h >>> 0);
  } catch {
    return "blocked";
  }
}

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
  try { localStorage.setItem(DEDUP_KEY, JSON.stringify({ ts: Date.now() })); } catch { /* ignore */ }
}

async function fireVisit(info: ReturnType<typeof collectClientInfo>) {
  const ctrl = new AbortController();
  const tid = window.setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(info),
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

  const handleAccept = () => {
    setShowConsent(false);
    if (clientInfo) fireVisit(clientInfo);
  };

  const handleDecline = () => setShowConsent(false);

  return { showConsent, handleAccept, handleDecline };
}
