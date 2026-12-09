import { BUSINESS, inr } from "@/lib/site";

/**
 * A price with the earlier price crossed out before it: "~~₹1,500~~ ₹999" (or "~~₹2,000~~ ₹1,499" with the video).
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
