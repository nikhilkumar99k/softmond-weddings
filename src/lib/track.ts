/**
 * Sends one Google Analytics event (see components/Analytics.tsx for the list). Does nothing when GA isn't loaded:
 * in development, or when a blocker stops it. Every event carries the page it happened on.
 */
export function track(name: string, params: Record<string, string | number> = {}) {
  try {
    window.gtag?.("event", name, { page: location.pathname, ...params });
  } catch {}
}
