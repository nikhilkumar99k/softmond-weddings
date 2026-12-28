import { BUSINESS, inr, OFF } from "@/lib/site";

/**
 * A price with the earlier price crossed out before it: "~~₹1,500~~ ₹449" (or "~~₹2,000~~ ₹949" with the video).
 * Set BUSINESS.priceWas to 0 to show the price alone.
 */
export default function Price({ amount, className = "" }: { amount: number; className?: string }) {
  const off = BUSINESS.priceWas - BUSINESS.priceSite;
  return (
    <span className={`whitespace-nowrap ${className}`}>
      {off > 0 && (
        <>
          <s className="text-[0.78em] opacity-60">
            <span className="sr-only">was </span>
            {inr(amount + off)}
          </s>{" "}
        </>
      )}
      {inr(amount)}
    </span>
  );
}

/** "70% off", worked out from the two prices in lib/site.ts. Only for the website on its own: with the video the share is smaller. */
export function Off({ className = "" }: { className?: string }) {
  if (!OFF) return null;
  return <span className={`inline-block whitespace-nowrap rounded-full bg-[#F1A532] px-[0.6em] py-[0.22em] font-ui font-medium leading-none tracking-normal text-[#1a1206] ${className}`}>{OFF}% off</span>;
}
