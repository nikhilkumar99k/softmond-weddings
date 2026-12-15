import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { siteFonts } from "@/lib/siteFonts";
import { BUSINESS, inr } from "@/lib/site";

export const metadata = { title: "Refund, privacy & terms · Softmond Weddings" };

/** the browser bar matches the site header (the root layout's red is for the invitations) */
export const viewport = { themeColor: "#0C0B0A" };

const SECTIONS = [
  {
    title: "Refunds",
    items: [
      "Changed your mind before we start designing (within 24 hours of payment)? Full refund.",
      "After we've shared the first preview, the payment is non-refundable — but we keep making corrections until you're happy.",
      `If we miss the ${BUSINESS.deliveryDays}-day delivery promise, you can ask for a full refund.`,
      "Refunds go back to the same UPI app, card or bank account you paid with, within 5–7 working days.",
    ],
  },
  {
    title: "Payments",
    items: [
      "Pay online in the order form — any UPI app, debit or credit card, or netbanking. Payments are processed securely by Razorpay; we never see your card or bank details.",
      "Your order is placed the moment your payment goes through, and you get an order ID and a payment ID.",
      "One payment counts for one order.",
      "If money was taken but no order was placed, message us on WhatsApp with the payment ID — we will place your order or refund you.",
    ],
  },
  {
    title: "Your privacy",
    items: [
      "We only use your details to make your invitation and to contact you about your order.",
      "Invitation pages are hidden from Google and other search engines; only people with the link can open them.",
      "Order details and photos are deleted 3 months after the wedding date (or earlier on request).",
      "We never sell or share your data.",
    ],
  },
  {
    title: "Terms",
    items: [
      `Price: ${inr(BUSINESS.priceSite)} for the website, ${inr(BUSINESS.priceVideo)} extra for the video. Paid in advance by UPI.`,
      "Small corrections (names, timings, venues) are free until the wedding day.",
      "Your invitation stays online for at least 6 months after the wedding.",
      "Please only send photos and music you have the right to use.",
    ],
  },
];

export default function Policies() {
  return (
    <div className={`site-theme theme-root min-h-screen ${siteFonts}`}>
      <SiteHeader />
      <main className="texture-buti px-4 pb-24 pt-12 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <h1 className="font-script text-[clamp(2.6rem,9vw,3.8rem)] text-maroon">Refund, privacy &amp; terms</h1>
          {SECTIONS.map((s) => (
            <section key={s.title} className="glass-card mt-8 rounded-2xl p-6">
              <h2 className="font-script text-3xl text-maroon">{s.title}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 font-serif text-lg text-ink-soft">
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </section>
          ))}
          <p className="mt-8 font-serif text-lg text-ink-soft">
            Questions? Email {BUSINESS.email}, WhatsApp {BUSINESS.whatsappLabel} or message us on Instagram{" "}
            <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className="text-maroon underline decoration-gold/60 underline-offset-4">
              {BUSINESS.instagramHandle}
            </a>
            .
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
