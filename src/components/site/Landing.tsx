"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { BUSINESS, HERO_ORDER, inr, whatsappOrderUrl } from "@/lib/site";
import WhatsAppIcon from "../WhatsAppIcon";

/** Phones: once the visitor scrolls past the hero, a slim bar keeps the price and the next step in reach */
export function StickyOrderBar() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > window.innerHeight * 0.9);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} transition={{ type: "spring", stiffness: 320, damping: 30 }} data-place="sticky-bar" className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-[1.75rem] py-2.5 pl-4 pr-2.5 md:hidden sm:pl-5">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl leading-none text-maroon">
                {inr(BUSINESS.priceSite)}
                {BUSINESS.priceWas > BUSINESS.priceSite && <s className="ml-2 text-sm text-ink-soft/70 max-[359px]:hidden">{inr(BUSINESS.priceWas)}</s>}
              </p>
              <p className="mt-1 truncate font-serif text-xs text-ink-soft">one-time</p>
            </div>
            <a href={whatsappOrderUrl("Hi Softmond! I'd like a wedding invitation website.")} target="_blank" rel="noopener noreferrer" aria-label="Ask on WhatsApp" className="gloss press flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white [--gloss-glow:rgb(37_211_102/.5)]">
              <WhatsAppIcon className="h-5 w-5" />
            </a>
            <Link href={HERO_ORDER} className="btn-primary shrink-0 !px-4 !py-3 !text-[0.68rem]">
              <Sparkles className="h-3.5 w-3.5" /> Order now
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
