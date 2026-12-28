import { BUSINESS } from "@/lib/site";

/** What a customer can count on, for the lines near the buttons. Only what the policies page (src/app/policies) already promises: change both together. */
export const TRUST = [
  { short: "Private preview first", long: "A private preview on WhatsApp first. Your final link comes after that." },
  { short: "Free corrections", long: "Small corrections to names, timings and venues are free until the wedding day." },
  { short: "UPI, card or netbanking", long: "Pay by any UPI app, card or netbanking. Razorpay handles it; we never see your card or bank details." },
];

/** the refund rule in one line, always shown with a link to the full policy */
export const REFUND = `Full refund within 24 hours of payment, before we start designing, or if we miss the ${BUSINESS.deliveryDays}-day delivery. No refund once the first preview is shared.`;
