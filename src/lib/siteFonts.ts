import { Bodoni_Moda, Geist } from "next/font/google";

/**
 * Type for Softmond's own pages (landing, order, ceremony pages, guide, policies) — never the invitations.
 * Bodoni Moda: a bridal-magazine didone for large display lines. Geist: everything else.
 * Loaded only by the pages that put `siteFonts` on their wrapper, so invitations don't download them.
 */
const didone = Bodoni_Moda({ subsets: ["latin"], weight: "400", style: "normal", variable: "--font-didone", display: "swap" });
const ui = Geist({ subsets: ["latin"], variable: "--font-ui", display: "swap" });

export const siteFonts = `${didone.variable} ${ui.variable}`;
