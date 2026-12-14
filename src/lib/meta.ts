import type { Metadata } from "next";
import type { Theme } from "./themes";
import type { Wedding } from "./types";
import { BUSINESS, inr } from "./site";
import { coupleLine, dateRange, mainEventOf } from "./format";

/** Page title, description and WhatsApp preview for one invitation. */
export function invitationMetadata(w: Wedding, image: string): Metadata {
  const main = mainEventOf(w);
  const title = `${coupleLine(w)} · Wedding Invitation · ${main.dateLabel}`;
  const description = `You are cordially invited to the wedding celebrations of ${coupleLine(w)} — ${w.events.map((e) => e.title).join(", ")}, ${dateRange(w)}, ${w.city}.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [{ url: image }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: { index: false, follow: false }, // private family invitations
  };
}

/** what each tag means to someone searching */
const KIND: Record<string, string> = {
  Hindu: "Hindu",
  Nikah: "Nikah",
  Muslim: "Muslim",
  Punjabi: "Punjabi",
  Sikh: "Sikh",
  Christian: "Christian",
  "South Indian": "South Indian",
};

/**
 * A design's live demo is a public showcase, so unlike a couple's invitation it is open to search engines,
 * with a title that says what it is ("Royal Palace — Hindu Wedding Invitation Website") rather than the sample couple's names.
 */
export function demoMetadata(theme: Theme): Metadata {
  const kind = theme.tags.map((t) => KIND[t]).find(Boolean);
  const title = `${theme.name} — ${kind ? `${kind} ` : ""}Wedding Invitation Website | ${BUSINESS.name}`;
  const description = `${theme.tagline} Live demo of the ${theme.name} digital wedding invitation: opening animation, countdown, events with maps, family details, music${theme.tags.includes("Christian") ? "" : " and English + हिंदी"}. Your own link for ${inr(BUSINESS.priceSite)}, ready in ${BUSINESS.deliveryDays} days.`;
  const url = `/demo/${theme.id}/`;
  const image = `/themes/${theme.id}.jpg`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: BUSINESS.name, images: [{ url: image, width: 600, height: 1134, alt: `${theme.name} wedding invitation design` }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    robots: { index: true, follow: true },
  };
}
