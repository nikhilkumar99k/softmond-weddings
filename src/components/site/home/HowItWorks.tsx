import { BUSINESS, inr } from "@/lib/site";

const STEPS = [
  { t: "Choose a design", d: "Open the live demos and pick the one that feels like your wedding." },
  { t: "Share your details", d: "Both names, your WhatsApp number and the wedding date. The rest can come later." },
  { t: `Pay ${inr(BUSINESS.priceSite)}`, d: "Online by UPI, card or netbanking. You get an order ID and a summary by email." },
  { t: "Approve the preview", d: "We send a private preview on WhatsApp. Ask for any change you like." },
  { t: "Share your link", d: `Within ${BUSINESS.deliveryDays} days: one link for WhatsApp, Instagram or SMS.` },
];

/** How it works: five short steps, all readable at once */
export default function HowItWorks({ id = "process-h" }: { id?: string }) {
  return (
    <div className="mx-auto grid max-w-[88rem] gap-3 px-5 sm:px-8 md:grid-cols-12 md:gap-6">
      <p className="text-[0.95rem] text-ash md:col-span-3 md:pt-3">How it works</p>
      <div className="md:col-span-9">
        <h2 id={id} className="display text-[clamp(2.1rem,5vw,4.6rem)] text-bone">Five steps to your link.</h2>
        <ol className="mt-6 border-t border-bone/10 sm:mt-10">
          {STEPS.map((s, i) => (
            <li key={s.t} className="grid grid-cols-[2.2rem_1fr] border-b border-bone/10 py-4 sm:grid-cols-[4rem_1fr] sm:py-6">
              <span className="text-[1.1rem] tabular-nums text-marigold2">{i + 1}</span>
              <div className="sm:flex sm:items-baseline sm:gap-8">
                <h3 className="text-[1.15rem] text-bone sm:w-[15rem] sm:shrink-0 sm:text-[1.3rem]">{s.t}</h3>
                <p className="mt-1 text-[1rem] leading-relaxed text-ash sm:mt-0">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
