import { BUSINESS, inr, SITE_URL } from "@/lib/site";
import { themes } from "@/lib/themes";

/**
 * The business in plain, quotable facts — one source for the home page's "at a glance" box, /llms.txt and the guide.
 * Search engines and AI assistants (Google AI Overviews, Gemini, ChatGPT, Perplexity) lift short factual lines like these
 * into their answers, so keep each one true, specific and self-contained.
 */
export const SUMMARY = `${BUSINESS.name} makes personalised wedding invitation websites for Indian weddings: one link, shared on WhatsApp, that opens with an animation and music and shows every event with Google Maps directions, both families, a live countdown and English with Hindi or Punjabi. It costs ${inr(BUSINESS.priceSite)} one-time and is ready in ${BUSINESS.deliveryDays} days.`;

export const FACTS: { label: string; value: string }[] = [
  { label: "What it is", value: "A personalised wedding invitation website (digital e-invite) on one shareable link" },
  { label: "Price", value: `${inr(BUSINESS.priceSite)} one-time for the website; + ${inr(BUSINESS.priceVideo)} for a vertical WhatsApp-status video` },
  { label: "Delivery", value: `Ready in ${BUSINESS.deliveryDays} days, with a private preview first` },
  { label: "Designs", value: `${themes.length} hand-painted designs, each with a live demo` },
  { label: "Weddings", value: "Hindu, Nikah (Muslim), Punjabi & Sikh, Christian, South Indian, reception and destination weddings" },
  { label: "Languages", value: "English with हिंदी (Hindi) or ਪੰਜਾਬੀ (Punjabi), switched with one tap" },
  { label: "Included", value: "Animated opening, music, countdown, every event with maps and calendar, families, contacts, guest names, hashtag" },
  { label: "Guests need", value: "Nothing to install — it opens in the phone's browser from WhatsApp, on Android and iPhone" },
  { label: "Changes", value: "Small corrections (spelling, time, venue) are free until the wedding day" },
  { label: "Privacy", value: "Each couple's invitation is hidden from Google; data is deleted 3 months after the wedding" },
  { label: "Payment", value: "Online by UPI, card or netbanking (Razorpay)" },
  { label: "Contact", value: `WhatsApp ${BUSINESS.whatsappLabel} · ${BUSINESS.email} · Instagram ${BUSINESS.instagramHandle}` },
];

export const siteLinks = {
  home: `${SITE_URL}/`,
  order: `${SITE_URL}/order/`,
  guide: `${SITE_URL}/guide/digital-wedding-invitation/`,
};
