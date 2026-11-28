const SAFE_HTTP_PROTOCOLS = new Set(["http:", "https:"]);
const SAFE_CONTACT_PROTOCOLS = new Set(["http:", "https:", "mailto:", "tel:"]);

export function safeExternalUrl(rawUrl: string | null | undefined, allowContact = false): string | null {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed, window.location.origin);
    const allowed = allowContact ? SAFE_CONTACT_PROTOCOLS : SAFE_HTTP_PROTOCOLS;
    return allowed.has(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}
