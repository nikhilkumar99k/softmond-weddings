import Link from "next/link";
import { REFUND, TRUST } from "@/data/trust";

const Tick = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 12 12" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m2 6.5 2.6 2.6L10 3.4" />
  </svg>
);

/** One small line under the buttons: preview, corrections, ways to pay and the refund policy */
export function TrustLine({ className = "", newTab = false }: { className?: string; /** where leaving would lose their place, as on the order form */ newTab?: boolean }) {
  return (
    <ul data-trust className={`flex flex-wrap gap-x-3.5 gap-y-1.5 leading-snug ${className}`}>
      {TRUST.map((t) => (
        <li key={t.short} className="flex items-center gap-1.5 whitespace-nowrap">
          <Tick className="h-3 w-3" />
          {t.short}
        </li>
      ))}
      <li>
        <Link href="/policies/" target={newTab ? "_blank" : undefined} className="-my-2 inline-block py-2 underline decoration-current/40 underline-offset-4">
          Refund policy
        </Link>
      </li>
    </ul>
  );
}

/** The same in full sentences, for the pricing section and the ad page */
export function TrustList({ className = "" }: { className?: string }) {
  return (
    <ul className={`grid gap-x-10 gap-y-3 text-[1rem] leading-relaxed text-ash md:grid-cols-2 ${className}`}>
      {TRUST.map((t) => (
        <li key={t.short} className="flex gap-3">
          <Tick className="mt-[0.45em] h-3.5 w-3.5 text-marigold2" />
          {t.long}
        </li>
      ))}
      <li className="flex gap-3">
        <Tick className="mt-[0.45em] h-3.5 w-3.5 text-marigold2" />
        <span>
          {REFUND}{" "}
          <Link href="/policies/" className="whitespace-nowrap text-bone underline decoration-bone/30 underline-offset-4">
            Refund policy
          </Link>
        </span>
      </li>
    </ul>
  );
}
