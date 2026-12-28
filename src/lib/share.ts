import type { Wedding } from "./types";
import { coupleLine, dateRange, dots, mainEventOf } from "./format";

export function whatsappShareUrl(w: Wedding, siteUrl: string) {
  const main = mainEventOf(w);
  const text =
    (w.invocation ? `${w.invocation.title}\n\n` : "") +
    `You are cordially invited to the wedding of *${coupleLine(w)}* 💐\n` +
    `🗓️ ${dateRange(w)} · ${w.city}\n💍 ${main.title}: ${dots(`${main.day}, ${main.dateLabel}`, main.time)}\n` +
    `\nView the invitation: ${siteUrl}\n\n${w.hashtag}`;
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function currentUrl() {
  return typeof window === "undefined" ? "" : window.location.origin + window.location.pathname;
}
