"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { BUSINESS, HERO_ORDER, whatsappOrderUrl } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

export const NAV = [
  { href: "/#designs", label: "Designs" },
  { href: "/#ceremonies", label: "Ceremonies" },
  { href: "/#process", label: "Process" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#contact", label: "Contact" },
];

/** The Softmond circle mark + wordmark */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group flex shrink-0 items-center gap-2.5 ${className}`} aria-label="Softmond Weddings — home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/site/mark-gold.png" alt="" width={30} height={30} className="h-[26px] w-[26px] shrink-0 transition-transform duration-700 group-hover:rotate-[60deg] sm:h-[30px] sm:w-[30px]" />
      <span className="font-ui text-[1.05rem] font-medium tracking-[-0.01em] text-bone">
        Softmond <span className="font-normal text-ash">Weddings</span>
      </span>
    </Link>
  );
}

/** A link whose label rolls up to a copy of itself on hover */
function RollLink({ href, children, onClick }: { href: string; children: string; onClick?: () => void }) {
  return (
    <Link href={href} onClick={onClick} className="group relative block overflow-hidden rounded-full px-4 py-1.5 text-[0.95rem] text-bone/80 transition-colors duration-300 hover:bg-bone/[0.07] hover:text-bone">
      <span className="block transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full motion-reduce:transition-none">{children}</span>
      <span aria-hidden="true" className="absolute inset-x-0 top-full block px-4 py-1.5 text-marigold2 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-full motion-reduce:transition-none">
        {children}
      </span>
    </Link>
  );
}

export function SiteHeader() {
  // "Order" opens the form with the hero design chosen; on the order form itself it keeps whatever design is being filled in
  const orderHref = usePathname()?.startsWith("/order") ? "/order/" : HERO_ORDER;
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 24);
    setHidden(y > 480 && y > prev && !open);
  });

  // the menu covers the page: lock scrolling under it, close on Escape, and keep Tab inside it
  // (the Close button and the menu's links), so focus never lands on the hidden page behind
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !menu.current || !toggle.current) return;
      const stops = [toggle.current, ...menu.current.querySelectorAll<HTMLElement>("a[href]")];
      const at = stops.indexOf(document.activeElement as HTMLElement);
      const next = at === -1 ? 0 : (at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length;
      e.preventDefault();
      stops[next].focus();
    };
    document.documentElement.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <>
      <motion.header
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.5, ease: EASE }}
        onFocusCapture={() => setHidden(false)}
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-500 ${solid && !open ? "glass-bar" : ""}`}
      >
        <div className="mx-auto flex h-[68px] max-w-[88rem] items-center justify-between gap-4 px-5 sm:px-8">
          <Logo />
          <nav aria-label="Main" className="glass hidden items-center gap-0.5 rounded-full p-1 lg:flex">
            {NAV.map((n) => (
              <RollLink key={n.href} href={n.href}>
                {n.label}
              </RollLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href={orderHref} className="btn-gloss group hidden items-center gap-2 overflow-hidden rounded-full py-2.5 pl-5 pr-2.5 text-[0.92rem] font-medium sm:inline-flex">
              <span className="relative z-10">Order your invitation</span>
              <span className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#1a1206] text-marigold2 transition-transform duration-500 group-hover:rotate-45" aria-hidden="true">
                <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 9 9 3M4 3h5v5" /></svg>
              </span>
            </Link>
            <button
              ref={toggle}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="site-menu"
              className="btn-glass flex h-11 items-center gap-3 rounded-full px-4 text-[0.92rem] lg:hidden"
            >
              {open ? "Close" : "Menu"}
              <span className="relative block h-2.5 w-4" aria-hidden="true">
                <span className={`absolute left-0 block h-px w-4 bg-current transition-all duration-500 ${open ? "top-1/2 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 block h-px w-4 bg-current transition-all duration-500 ${open ? "top-1/2 -rotate-45" : "top-full"}`} />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menu}
            id="site-menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.75, ease: EASE }}
            className="glass-veil fixed inset-0 z-40 flex flex-col px-5 pb-8 pt-24 sm:px-8"
          >
            <nav aria-label="Menu" className="flex flex-1 flex-col justify-center">
              {[...NAV, { href: orderHref, label: "Order" }].map((n, i) => (
                <div key={n.href} className="overflow-hidden border-b border-bone/10">
                  <motion.div initial={{ y: "100%" }} animate={{ y: "0%" }} exit={{ y: "100%" }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 + i * 0.05 }}>
                    <Link href={n.href} onClick={() => setOpen(false)} className="flex items-baseline justify-between py-3 text-bone">
                      <span className="display text-[clamp(2.6rem,11vw,4.5rem)]">{n.label}</span>
                      <span className="text-sm text-ash" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    </Link>
                  </motion.div>
                </div>
              ))}
            </nav>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.5 } }} exit={{ opacity: 0 }} className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem] text-ash">
              <a href={whatsappOrderUrl("Hi Softmond! I'd like a wedding invitation website.")} target="_blank" rel="noopener noreferrer" className="hover:text-bone">WhatsApp {BUSINESS.whatsappLabel}</a>
              <a href={`mailto:${BUSINESS.email}`} className="hover:text-bone">{BUSINESS.email}</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* the header is fixed: keep the page's content clear of it */}
      <div aria-hidden="true" className="h-[68px]" />
    </>
  );
}
