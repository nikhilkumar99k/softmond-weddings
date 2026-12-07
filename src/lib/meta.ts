import type { Metadata } from "next";
import type { Wedding } from "./types";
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
