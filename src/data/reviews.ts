/**
 * Reviews from real customers, in their own words and with their permission. The section on the home page and on /start/
 * stays hidden while this list is empty. Never write one yourself, and never add stars or numbers nobody gave.
 *
 * To add one, copy this into the list and fill it in:
 *   { name: "Their name, as they agreed to show it", city: "Jaipur", text: "Their exact words", from: "WhatsApp", month: "January 2027" },
 */
export type Review = { name: string; text: string; /** where they wrote it */ from: "WhatsApp" | "Instagram" | "Google" | "Email"; month: string; city?: string };

export const REVIEWS: Review[] = [];
