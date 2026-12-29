/**
 * Messages from real customers, shown as small chat cards on the home page and on /start/. The section stays hidden while
 * this list is empty. Only their own words, with their permission. Never write one yourself, and never add stars or numbers
 * nobody gave.
 *
 * Keep them very short: one to three messages each. No phone numbers, no surnames unless they agreed. To add one:
 *   { name: "First name, as they agreed to show it", city: "Jaipur", from: "WhatsApp", month: "January 2027", messages: ["Their exact words"] },
 *
 * To show the real screenshot instead, crop it to the message, hide the number and the photo, put it in public/reviews/ and add
 *   image: { src: "/reviews/file-name.webp", width: 720, height: 480 }
 * `messages` then holds what the picture says, for people who can't see it.
 */
export type Review = {
  name: string;
  city?: string;
  from: "WhatsApp" | "Instagram";
  month: string;
  messages: string[];
  image?: { src: string; width: number; height: number };
};

export const REVIEWS: Review[] = [];
