import { TRACKED } from "./track";

/**
 * Where an order came from. The ad's own tags (?utm_source=ig&utm_medium=paid&utm_campaign=…) are on the first page only,
 * so they are kept on the visitor's device and added to the order ("Came from" in the order sheet). The newest tagged link
 * wins; without one, the first site that led here is kept. Only these labels: no click ids, nothing about the person.
 */
const KEY = "softmond-source";
const TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
const KEEP = 60 * 86_400_000;

type Source = { from: string; page: string; at: number };
/** for browsers that refuse storage: lasts as long as the tab isn't reloaded */
let here: Source | null = null;

const read = (): Source | null => {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Source | null;
    if (s?.from && Date.now() - s.at < KEEP) return s;
  } catch {}
  return here;
};

/** called on arrival (components/Analytics.tsx) */
export function rememberSource() {
  try {
    if (window.self !== window.top || !new RegExp(TRACKED).test(location.pathname)) return;
    const q = new URLSearchParams(location.search);
    const tags = TAGS.map((t) => q.get(t)?.trim().slice(0, 60)).filter(Boolean).join(" / ");
    let from = tags;
    if (!from) {
      if (read() || !document.referrer) return;
      const host = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (host === location.hostname) return;
      from = host;
    }
    here = { from, page: location.pathname, at: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(here));
  } catch {}
}

/** "ig / paid / december, first page /start/", or "" when nothing is known */
export function orderSource() {
  const s = read();
  return s ? `${s.from}, first page ${s.page}` : "";
}
