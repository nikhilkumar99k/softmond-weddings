/**
 * Softmond's own pages: the only ones Google Analytics runs on. A couple's invitation (/<their-names>/, often with
 * ?to=<guest>) is not among them: its address and title are people's names, and its visitors are guests, not customers.
 * The root layout uses the same pattern before anything else loads.
 */
export const TRACKED = "^/(?:(?:demo|designs|guide|order|policies|start)(?:/|$)|$)";

export type PageType = "home" | "demo" | "ceremony" | "guide" | "order" | "policies" | "ad_landing" | "other";
export function pageType(path: string): PageType {
  const first = path.split("/")[1] ?? "";
  if (!first) return "home";
  return ({ demo: "demo", designs: "ceremony", guide: "guide", order: "order", policies: "policies", start: "ad_landing" } as const)[first] ?? "other";
}

/** the design a demo page shows ("" elsewhere) */
export const demoTheme = (path: string) => path.match(/^\/demo\/([^/]+)/)?.[1] ?? "";

/**
 * Sends one Google Analytics event (see components/Analytics.tsx for the list). Does nothing when GA isn't loaded: in
 * development, inside a frame, on a couple's invitation, or when a blocker stops it. Every event carries the page it
 * happened on and that page's type. Never pass names, phone numbers, e-mails or addresses.
 */
export function track(name: string, params: Record<string, unknown> = {}) {
  try {
    if (!new RegExp(TRACKED).test(location.pathname)) return;
    window.gtag?.("event", name, { page: location.pathname, page_type: pageType(location.pathname), ...params });
  } catch {}
}

/** The same, but only once per `id` on this device (an order's purchase must not count again after a reload or a retry) */
export function trackOnce(id: string, name: string, params: Record<string, unknown> = {}) {
  const key = `softmond-sent-${name}`;
  try {
    const sent = (localStorage.getItem(key) ?? "").split(" ");
    if (sent.includes(id)) return;
    localStorage.setItem(key, [...sent.slice(-19), id].join(" ").trim());
  } catch {}
  track(name, params);
}
