import Link from "next/link";
import { WHATSAPP_ASK } from "@/lib/order";
import { BUSINESS, HERO_ORDER, inr, OFF, whatsappOrderUrl } from "@/lib/site";
import { Off } from "../Price";
import WhatsAppIcon from "../WhatsAppIcon";
import { TrustLine } from "./Trust";

/** What it is, what it costs and the first way on (WhatsApp). The page adds its own second button. */
export function Offer({ children }: { children: React.ReactNode }) {
  return (
    <>
      <h1 className="display max-w-[15ch] text-balance text-[clamp(2.15rem,9.6vw,2.7rem)] leading-[1.04] text-bone sm:max-w-[22ch] sm:text-[clamp(3rem,6vw,5.6rem)]">Wedding invitation website, aapke naam ke saath</h1>
      <p className="mt-3.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[1rem] leading-snug text-bone sm:mt-7 sm:gap-x-4 sm:text-[1.25rem]">
        <b className="text-[1.5rem] font-medium leading-none text-[#F1C98A] sm:text-[2.2rem]">{inr(BUSINESS.priceSite)}</b>
        {OFF > 0 && <s className="text-ash"><span className="sr-only">was </span>{inr(BUSINESS.priceWas)}</s>}
        <Off className="text-[0.9rem] sm:text-[1.05rem]" />
        <span className="w-full sm:w-auto">One-time. {BUSINESS.deliveryDays} din mein ready.</span>
      </p>
      <div className="mt-4 flex gap-2.5 text-[0.95rem] font-medium max-[374px]:gap-2 max-[374px]:text-[0.88rem] sm:mt-8 sm:text-[1.08rem]">
        <a href={whatsappOrderUrl(WHATSAPP_ASK)} target="_blank" rel="noopener noreferrer" className="press inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#25D366] px-3 text-[#062a12] sm:flex-none sm:px-7">
          <WhatsAppIcon className="h-5 w-5 shrink-0" /> Order on WhatsApp
        </a>
        {children}
      </div>
      <TrustLine className="mt-3.5 text-[0.84rem] text-ash max-[374px]:text-[0.8rem] sm:mt-6 sm:text-[0.98rem]" />
    </>
  );
}

/** Phones: the price, WhatsApp and the order form, at the foot of the screen from the first paint */
export function StickyOrderBar() {
  const btn = "press inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 text-[0.95rem] font-medium max-[374px]:px-3 max-[374px]:text-[0.88rem]";
  return (
    <div data-place="sticky-bar" className="fixed inset-x-0 bottom-0 z-40 border-t border-bone/10 bg-[#0C0B0A] pb-[max(0.6rem,env(safe-area-inset-bottom))] pl-4 pr-3 pt-2.5 md:hidden">
      <div className="mx-auto flex max-w-[34rem] items-center gap-2">
        <p className="mr-auto min-w-0 leading-none">
          <span className="block text-[1.25rem] font-medium text-[#F1C98A]">{inr(BUSINESS.priceSite)}</span>
          {OFF > 0 && (
            <span className="mt-1.5 flex items-center gap-1.5">
              <s className="text-[0.82rem] text-ash"><span className="sr-only">was </span>{inr(BUSINESS.priceWas)}</s>
              <Off className="text-[0.7rem]" />
            </span>
          )}
        </p>
        <a href={whatsappOrderUrl(WHATSAPP_ASK)} target="_blank" rel="noopener noreferrer" className={`${btn} bg-[#25D366] text-[#062a12]`}>
          <WhatsAppIcon className="h-[1.1rem] w-[1.1rem] shrink-0" /> WhatsApp
        </a>
        <Link href={HERO_ORDER} className={`${btn} border border-[#F1A532]/70 text-[#F6D9A8]`}>
          Order
        </Link>
      </div>
    </div>
  );
}
