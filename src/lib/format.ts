import type { Venue, Wedding, WeddingEvent } from "./types";

/** Split "A & B" into ["A &", "B"] so names break cleanly between people, never mid-name. */
export function splitPair(s: string): [string, string] {
  for (const sep of [" & ", " एवं ", " ਅਤੇ "]) {
    const i = s.indexOf(sep);
    if (i !== -1) return [s.slice(0, i) + sep.trimEnd(), s.slice(i + sep.length)];
  }
  return [s, ""];
}

export const mapsDirectionsUrl = (v: Venue) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(v.mapsQuery)}`;
export const mapsSearchUrl = (v: Venue) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v.mapsQuery)}`;
export const mapsEmbedUrl = (v: Venue) => `https://www.google.com/maps?q=${encodeURIComponent(v.mapsQuery)}&output=embed`;

/** "7:30 PM onwards · Jaipur", leaving out what isn't there (an event may have no time yet) */
export const dots = (...parts: string[]) => parts.filter(Boolean).join(" · ");

export const venueOf = (w: Wedding, id: string) => w.venues.find((v) => v.id === id) ?? w.venues[0];
export const mainEventOf = (w: Wedding) => w.events.find((e) => e.id === w.mainEvent) ?? w.events[w.events.length - 1];

/** The two names in the couple's chosen order. */
export function names(w: Wedding) {
  const b = { en: w.couple.bride, hi: w.couple.brideHi || w.couple.bride };
  const g = { en: w.couple.groom, hi: w.couple.groomHi || w.couple.groom };
  return w.couple.first === "bride" ? [b, g] : [g, b];
}

/** "Rohan & Ananya" */
export const coupleLine = (w: Wedding) => names(w).map((n) => n.en).join(" & ");

/** "R & A" */
export const monogram = (w: Wedding) => names(w).map((n) => n.en[0]) as [string, string];

/** "25 Feb" from "25 February 2027" */
export const shortDate = (e: WeddingEvent) => {
  const [d, m] = e.dateLabel.split(" ");
  return `${d} ${m.slice(0, 3)}`;
};
export const shortDateHi = (e: WeddingEvent) => {
  const [d, m] = e.dateLabelHi.split(" ");
  return `${d} ${m}`;
};

/** "25–27 February 2027" across all events */
export function dateRange(w: Wedding) {
  const first = w.events[0];
  const last = w.events[w.events.length - 1];
  if (first.date === last.date) return first.dateLabel;
  const [d1, m1] = first.dateLabel.split(" ");
  const [d2, m2, y2] = last.dateLabel.split(" ");
  return m1 === m2 ? `${d1}–${d2} ${m2} ${y2}` : `${d1} ${m1} – ${d2} ${m2} ${y2}`;
}
export function dateRangeHi(w: Wedding) {
  const first = w.events[0];
  const last = w.events[w.events.length - 1];
  if (first.date === last.date) return first.dateLabelHi;
  const [d1, m1] = first.dateLabelHi.split(" ");
  const [d2, m2, y2] = last.dateLabelHi.split(" ");
  return m1 === m2 ? `${d1}–${d2} ${m2} ${y2}` : `${d1} ${m1} – ${d2} ${m2} ${y2}`;
}

/** "27 · 02 · 2027" */
export function dotDate(e: WeddingEvent) {
  const [y, m, d] = e.date.split("-");
  return `${d} · ${m} · ${y}`;
}

const WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];
const WORDS_HI = ["", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात"];
export const countWord = (n: number) => WORDS[n] ?? String(n);
export const countWordHi = (n: number) => WORDS_HI[n] ?? String(n);

/** "#RohanWedsAnanya" → ["#Rohan", "Ananya"] around the word "Weds" */
export function hashtagParts(tag: string): [string, string] | null {
  const i = tag.indexOf("Weds");
  return i > 0 ? [tag.slice(0, i), tag.slice(i + 4)] : null;
}

/** file-name friendly couple id, e.g. "rohan-ananya" */
export const fileId = (w: Wedding) => names(w).map((n) => n.en.toLowerCase().replace(/[^a-z0-9]+/g, "-")).join("-");

export const navLinks = [
  { href: "#home", label: "Home", labelHi: "मुख्य" },
  { href: "#story", label: "Story", labelHi: "कहानी" },
  { href: "#events", label: "Events", labelHi: "कार्यक्रम" },
  { href: "#family", label: "Family", labelHi: "परिवार" },
  { href: "#venue", label: "Venue", labelHi: "स्थान" },
];

/** true when text is in Latin script (e.g. an English Bible verse), so it gets the serif face, not the Devanagari one */
export const isLatin = (s: string) => !/[\u0590-\u1CFF\uA8E0-\uA8FF]/.test(s);
