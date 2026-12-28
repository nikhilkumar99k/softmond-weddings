import Price from "@/components/Price";
import { BUSINESS, inr } from "@/lib/site";

/** `a` is the answer; where it isn't plain text, `text` says the same for search engines */
export type Question = { id: string; q: string; a: React.ReactNode; text?: string };

export const FAQ: Question[] = [
  { id: "included", q: "What's included?", a: `A grand opening (palace doors, a sealed envelope or a card), a live countdown, every event with maps and directions, both families with tap-to-call numbers, music and a flower shower, in English with हिंदी or ਪੰਜਾਬੀ. Guests need no app — and with “…?to=Sharma Ji” the invitation greets each guest by name. Small corrections are free.` },
  { id: "order", q: "How do I order?", text: `Pick a design, then give us both names, your WhatsApp number and the wedding date, on the order form or on WhatsApp. Pay ${inr(BUSINESS.priceSite)} online (any UPI app, card or netbanking) and you get an order ID. Parents' names, events, venues and photos can come after that. We send a private preview on WhatsApp, and your final link within ${BUSINESS.deliveryDays} days.`, a: <>{"Pick a design, then give us both names, your WhatsApp number and the wedding date, on the order form or on WhatsApp. Pay "}<Price amount={BUSINESS.priceSite} />{` online (any UPI app, card or netbanking) and you get an order ID. Parents' names, events, venues and photos can come after that. We send a private preview on WhatsApp, and your final link within ${BUSINESS.deliveryDays} days.`}</> },
  { id: "ceremonies", q: "Do you make Nikah, Sikh, Christian and South Indian invitations?", a: "Yes. Nikah designs open with Bismillah and use only Nikah artwork; Punjabi designs come in English + ਪੰਜਾਬੀ with ੴ; Christian designs are English-only with a Bible verse; South Indian designs have Muhurtham and Kasavu details." },
  { id: "when", q: "When will I get my invitation?", a: `Within ${BUSINESS.deliveryDays} days of payment confirmation, usually sooner. We share a private preview first so you can ask for changes.` },
  { id: "link", q: "What will my link look like?", a: "wedding-invitation.softmond.com/yourname-weds-partnername — one clean link to share on WhatsApp, Instagram or SMS. Add ?to=Guest Name and it greets each guest personally." },
  { id: "changes", q: "Can I change details later?", a: "Yes. Small corrections (spelling, time, venue) are free until the wedding day — just message us." },
  { id: "video", q: "Do you make the video too?", a: `Yes — add ${inr(BUSINESS.priceVideo)} and we record a vertical video of your invitation, perfect for WhatsApp status and Instagram reels.` },
  { id: "private", q: "Is my family's information private?", a: "Your invitation is hidden from Google and only opens for people you share the link with. We delete your data 3 months after the wedding." },
];

/** Questions that open on a tap */
export function Questions({ items }: { items: Question[] }) {
  return (
    <>
      {items.map((f) => (
        <details key={f.q} className="group border-b border-bone/10">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[clamp(1.15rem,1.8vw,1.45rem)] text-bone [&::-webkit-details-marker]:hidden">
            {f.q}
            <span aria-hidden="true" className="glass-icon relative h-8 w-8 shrink-0 rounded-full transition-transform duration-500 group-open:rotate-45">
              <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-current" />
              <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-current" />
            </span>
          </summary>
          <p className="max-w-2xl pb-7 text-[1.04rem] leading-relaxed text-ash">{f.a}</p>
        </details>
      ))}
    </>
  );
}
