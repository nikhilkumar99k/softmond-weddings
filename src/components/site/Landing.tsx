"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Music2, Navigation, Sparkles } from "lucide-react";
import { BUSINESS, inr, whatsappOrderUrl } from "@/lib/site";
import WhatsAppIcon from "../WhatsAppIcon";
import IPhone from "./IPhone";

/** days · hours · minutes · seconds to a date, ticking every second (after the page loads, so the static HTML matches) */
function useCountdown(iso: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const ms = Math.max(0, new Date(iso).getTime() - (now ?? new Date(iso).getTime() - 86_400_000 * 120));
  return [Math.floor(ms / 86_400_000), Math.floor(ms / 3_600_000) % 24, Math.floor(ms / 60_000) % 60, Math.floor(ms / 1000) % 60];
}

const pad = (n: number) => String(n).padStart(2, "0");

/* ---- the gold line-art behind the hero phone: a slow-turning mandala of fine lines ---- */
// points on a circle (rounded, so the server and the browser draw the same numbers)
const f = (n: number) => Math.round(n * 10) / 10;
const at = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${f(r * Math.sin(a))},${f(-r * Math.cos(a))}`;
};
const PETALS = Array.from({ length: 24 }, (_, i) => {
  const a = i * 15;
  return `M${at(236, a - 6.5)}Q${at(292, a - 6.5)} ${at(304, a)}Q${at(292, a + 6.5)} ${at(236, a + 6.5)}`;
}).join("");
const VEINS = Array.from({ length: 24 }, (_, i) => `M${at(246, i * 15)}L${at(284, i * 15)}`).join("");
const RAYS = Array.from({ length: 48 }, (_, i) => `M${at(326, i * 7.5)}L${at(i % 2 ? 412 : 468, i * 7.5)}`).join("");
const TIPS = Array.from({ length: 12 }, (_, i) => at(478, i * 30).split(",").map(Number));

function HeroLines() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 -z-10 aspect-square w-[240%] -translate-x-1/2 -translate-y-1/2 sm:w-[300%]">
      <svg viewBox="-490 -490 980 980" fill="none" stroke="currentColor" className="h-full w-full text-gold-deep motion-safe:animate-[spin_300s_linear_infinite]">
        <defs>
          <radialGradient id="hero-lines-fade" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="490">
            <stop offset="0.45" stopColor="#fff" />
            <stop offset="0.72" stopColor="#fff" stopOpacity="0.7" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="hero-lines-mask">
            <circle r="490" fill="url(#hero-lines-fade)" stroke="none" />
          </mask>
        </defs>
        <g mask="url(#hero-lines-mask)">
          <circle r="232" strokeWidth="0.8" opacity="0.45" />
          <path d={PETALS} strokeWidth="1" opacity="0.5" />
          <path d={VEINS} strokeWidth="0.6" opacity="0.3" />
          <circle r="312" strokeWidth="0.8" opacity="0.45" />
          <circle r="319" strokeWidth="2.2" strokeDasharray="0 10.5" strokeLinecap="round" opacity="0.45" />
          <path d={RAYS} strokeWidth="0.8" opacity="0.45" />
          <circle r="478" strokeWidth="0.7" opacity="0.35" />
          {TIPS.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.6" fill="currentColor" stroke="none" opacity="0.4" />
          ))}
        </g>
      </svg>
    </div>
  );
}

/**
 * The hero product, live: the real Royal Palace demo running inside a phone.
 * On small screens (and until it loads) its screenshot shows instead, so the page stays light.
 */
export function HeroPhone() {
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.76);
  useEffect(() => {
    // the real invitation runs inside the phone; on small screens it waits a moment so the page itself loads first
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const go = window.setTimeout(() => setLive(true), wide ? 0 : 1200);
    const fit = () => box.current && setScale(box.current.clientWidth / 390);
    fit();
    window.addEventListener("resize", fit);
    return () => {
      window.clearTimeout(go);
      window.removeEventListener("resize", fit);
    };
  }, []);
  const [d, h, m, s] = useCountdown("2027-02-27T18:30:00+05:30");

  return (
    <div className="relative mx-auto w-[min(74vw,320px)]">
      {/* glow & gold line-art behind the phone */}
      <div aria-hidden="true" className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(var(--c-gold)/.35),transparent)] blur-2xl" />
      <HeroLines />

      <IPhone movement="hero" bar="#f6eedf" url="wedding-invitation.softmond.com">
        <div ref={box} className="absolute inset-0 bg-ivory">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/themes/royal-palace-classic.jpg" alt="Royal Palace invitation on a phone" className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700 ${loaded ? "opacity-0" : "opacity-100"}`} />
          {live && (
            <iframe
              title="Royal Palace — live demo"
              src="/demo/royal-palace/?color=classic"
              onLoad={() => setLoaded(true)}
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{ width: 390, height: 390 * (17 / 9), transform: `scale(${scale})` }}
              loading="lazy"
              tabIndex={-1}
              aria-hidden="true"
            />
          )}
          {/* the whole screen is one link: the demo opens in a new tab instead of being used inside the phone */}
          <Link href="/demo/royal-palace/?color=classic" target="_blank" rel="noopener" aria-label="Open the Royal Palace live demo in a new tab" className="group/open absolute inset-0 z-10 cursor-pointer">
            <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-gold/60 bg-ivory/95 px-4 py-2 font-display text-[0.62rem] uppercase tracking-[0.2em] text-maroon opacity-0 shadow-card transition-opacity duration-300 group-hover/open:opacity-100 group-focus-visible/open:opacity-100">
              Open live demo ↗
            </span>
          </Link>
        </div>
      </IPhone>

      {/* floating notes around the phone */}
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8, duration: 0.7 }} className="pointer-events-none absolute -left-5 top-[11%] z-20 rounded-2xl border border-gold/40 bg-ivory/95 px-3 py-2 shadow-card backdrop-blur sm:-left-[38%] sm:top-[16%] sm:px-4 sm:py-3">
        <p className="font-display text-[0.58rem] uppercase tracking-[0.2em] text-ink-soft">Counting down</p>
        <p className="mt-0.5 font-display text-base tabular-nums text-maroon sm:mt-1 sm:text-lg">
          {d}d · {pad(h)}:{pad(m)}:<span className="text-gold-deep">{pad(s)}</span>
        </p>
      </motion.div>
      <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.1, duration: 0.7 }} className="pointer-events-none absolute -right-5 bottom-[3%] z-20 flex items-center gap-2 rounded-2xl border border-gold/40 bg-ivory/95 px-2.5 py-2 shadow-card backdrop-blur sm:bottom-auto sm:-right-[34%] sm:top-[46%] sm:px-4 sm:py-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 bg-maroon text-ivory"><Music2 className="h-4 w-4" /></span>
        <span className="font-serif text-[0.78rem] leading-tight text-ink sm:text-sm">Music plays<br /><span className="text-ink-soft">as the doors open</span></span>
      </motion.div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.4, duration: 0.7 }} className="pointer-events-none absolute -left-5 top-[42%] z-20 flex items-center gap-2 rounded-2xl border border-gold/40 bg-ivory/95 px-2.5 py-2 shadow-card backdrop-blur sm:top-auto sm:-left-[30%] sm:bottom-[12%] sm:px-4 sm:py-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 bg-[#25D366] text-white"><WhatsAppIcon className="h-4 w-4" /></span>
        <span className="font-serif text-[0.78rem] leading-tight text-ink sm:text-sm">“Dear Sharma Ji”<br /><span className="text-ink-soft">a link for every guest</span></span>
      </motion.div>
      <Link href="/demo/royal-palace/?color=classic" target="_blank" rel="noopener" className="absolute -bottom-12 left-1/2 -translate-x-1/2 whitespace-nowrap font-display text-[0.7rem] uppercase tracking-[0.22em] text-maroon underline decoration-gold/60 underline-offset-4">
        Open it full screen →
      </Link>
    </div>
  );
}

/** A guest's-eye tour of the features — each card shows the thing working, not a description of it */
export function LiveFeatures() {
  const [d, h, m, s] = useCountdown("2027-02-27T18:30:00+05:30");
  const langs = [
    { k: "English", t: "With love & blessings", cls: "font-script text-3xl" },
    { k: "हिंदी", t: "स्नेह एवं आशीर्वाद सहित", cls: "font-deva text-2xl" },
    { k: "ਪੰਜਾਬੀ", t: "ਪਿਆਰ ਤੇ ਅਸੀਸਾਂ ਸਹਿਤ", cls: "font-deva text-2xl" },
    { k: "Nikah", t: "بِسْمِ ٱللَّٰهِ", cls: "font-serif text-3xl" },
  ];
  const [li, setLi] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setLi((x) => (x + 1) % langs.length), 2200);
    return () => window.clearInterval(t);
  }, [langs.length]);

  return (
    <div className="mt-12 grid gap-4 md:grid-cols-6">
      {/* countdown */}
      <div className="ornate-card flex flex-col items-center justify-center px-5 py-6 sm:px-6 sm:py-8 text-center md:col-span-3">
        <p className="eyebrow">Live countdown</p>
        <div className="mt-4 flex items-end gap-3 sm:gap-5">
          {[
            [d, "Days"],
            [h, "Hours"],
            [m, "Minutes"],
            [s, "Seconds"],
          ].map(([v, l]) => (
            <div key={l as string} className="w-16 sm:w-20">
              <div className="rounded-t-full border border-gold/50 bg-gradient-to-b from-ivory to-champagne/60 pb-2 pt-4 font-display text-3xl font-light tabular-nums text-maroon sm:text-4xl">{pad(v as number)}</div>
              <div className="rounded-b-md bg-maroon py-1 font-display text-[0.55rem] uppercase tracking-[0.18em] text-ivory">{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* languages */}
      <div className="ornate-card flex flex-col items-center justify-center overflow-hidden px-5 py-6 sm:px-6 sm:py-8 text-center md:col-span-3">
        <p className="eyebrow">Your language, one tap</p>
        <div className="mt-4 flex gap-1 rounded-full border border-gold/50 bg-ivory p-1">
          {langs.map((l, i) => (
            <button key={l.k} type="button" onClick={() => setLi(i)} className={`rounded-full px-3 py-1.5 text-xs transition ${i === li ? "bg-maroon text-ivory" : "text-maroon"}`}>
              {l.k}
            </button>
          ))}
        </div>
        <div className="relative mt-5 h-14 w-full">
          <AnimatePresence mode="wait">
            <motion.p key={li} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4 }} className={`absolute inset-x-0 text-maroon ${langs[li].cls}`}>
              {langs[li].t}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* whatsapp share */}
      <div className="ornate-card px-5 py-6 sm:px-6 sm:py-8 md:col-span-2">
        <p className="eyebrow text-center">Shared on WhatsApp</p>
        <div className="mx-auto mt-4 max-w-[16rem] rounded-2xl bg-[#e7ddd3] p-3">
          <div className="ml-auto w-[88%] overflow-hidden rounded-xl rounded-tr-sm bg-[#d9fdd3] shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/themes/royal-palace-maroon-night.jpg" alt="" className="h-28 w-full object-cover object-[50%_42%]" loading="lazy" />
            <div className="px-2.5 py-2">
              <p className="font-serif text-sm font-medium leading-tight text-ink">Rohan weds Ananya 💐</p>
              <p className="text-[0.65rem] text-ink-soft">wedding-invitation.softmond.com</p>
              <p className="mt-1 text-right text-[0.6rem] text-ink-soft">7:42 PM ✓✓</p>
            </div>
          </div>
        </div>
      </div>

      {/* maps */}
      <div className="ornate-card px-5 py-6 sm:px-6 sm:py-8 md:col-span-2">
        <p className="eyebrow text-center">Every venue, mapped</p>
        <div className="relative mx-auto mt-4 h-32 max-w-[16rem] overflow-hidden rounded-2xl border border-gold/40 bg-[linear-gradient(135deg,#efe6d2_25%,#f6efe0_25%,#f6efe0_50%,#efe6d2_50%,#efe6d2_75%,#f6efe0_75%)] bg-[length:28px_28px]">
          <div aria-hidden="true" className="absolute left-0 right-0 top-1/2 h-3 -rotate-6 bg-white/80" />
          <div aria-hidden="true" className="absolute bottom-0 left-1/3 top-0 w-3 rotate-12 bg-white/80" />
          <motion.span animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 1.6 }} className="absolute left-[46%] top-[22%] text-maroon">
            <MapPin className="h-9 w-9 fill-maroon/90 text-ivory" />
          </motion.span>
          <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-maroon px-2.5 py-1 font-display text-[0.55rem] uppercase tracking-[0.14em] text-ivory"><Navigation className="h-3 w-3" /> Directions</span>
        </div>
      </div>

      {/* music */}
      <div className="ornate-card px-5 py-6 sm:px-6 sm:py-8 md:col-span-2">
        <p className="eyebrow text-center">Music & flowers</p>
        <div className="mx-auto mt-6 flex h-20 max-w-[12rem] items-end justify-center gap-1.5">
          {Array.from({ length: 14 }, (_, i) => (
            <motion.span key={i} className="w-2 rounded-full bg-gradient-to-t from-maroon to-gold" animate={{ height: ["20%", `${40 + ((i * 37) % 60)}%`, "25%"] }} transition={{ repeat: Infinity, duration: 0.9 + (i % 5) * 0.18, ease: "easeInOut" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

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
        <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ type: "spring", stiffness: 300, damping: 30 }} className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/40 bg-ivory/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_-18px_rgb(var(--c-maroon-deep)/.4)] backdrop-blur md:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl leading-none text-maroon">
                {inr(BUSINESS.priceSite)}
                {BUSINESS.priceWas > BUSINESS.priceSite && <s className="ml-2 text-sm text-ink-soft/70">{inr(BUSINESS.priceWas)}</s>}
              </p>
              <p className="mt-1 truncate font-serif text-xs text-ink-soft">one-time</p>
            </div>
            <a href={whatsappOrderUrl("Hi Softmond! I'd like a wedding invitation website.")} target="_blank" rel="noopener noreferrer" aria-label="Ask on WhatsApp" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
              <WhatsAppIcon className="h-5 w-5" />
            </a>
            <Link href="#themes" className="btn-primary shrink-0 !px-4 !py-3 !text-[0.68rem]">
              <Sparkles className="h-3.5 w-3.5" /> Choose design
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const CEREMONIES = [
  { tag: "Hindu", title: "Hindu", sub: "North Indian · Royal", line: "॥ श्री गणेशाय नमः ॥", font: "font-deva", img: "royal-palace-maroon-night" },
  { tag: "Nikah", title: "Nikah", sub: "Mehendi · Nikah · Walima", line: "بِسْمِ ٱللَّٰهِ", font: "font-serif", img: "mehfil-emerald" },
  { tag: "Punjabi", title: "Punjabi & Sikh", sub: "Chooda · Jaggo · Anand Karaj", line: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ", font: "font-deva", img: "phulkari-phulkari" },
  { tag: "Christian", title: "Christian", sub: "Holy Matrimony · Reception", line: "Love is patient, love is kind", font: "font-serif italic", img: "cathedral-navy" },
  { tag: "South Indian", title: "South Indian", sub: "Muhurtham · Kasavu · Temple", line: "शुभ मुहूर्तम्", font: "font-deva", img: "kerala-kasavu" },
];

/** Five doors into the collection, one per ceremony — each picks the gallery filter */
export function CeremonyTiles() {
  const pick = (tag: string) => {
    window.dispatchEvent(new CustomEvent("gallery-tag", { detail: tag }));
    document.getElementById("themes")?.scrollIntoView({ behavior: "smooth" });
  };
  return (
    <div className="-mx-4 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
      {CEREMONIES.map((c) => (
        <button key={c.tag} type="button" onClick={() => pick(c.tag)} className="group relative w-[12.5rem] shrink-0 snap-center overflow-hidden rounded-[1.6rem] border border-gold/40 bg-ivory text-left shadow-card transition duration-500 hover:-translate-y-1.5 md:w-auto">
          <div className="relative h-56 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/themes/${c.img}.jpg`} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_30%] transition duration-700 group-hover:scale-105" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#1a0d10]/85 via-[#1a0d10]/15 to-transparent" />
            <p className={`absolute inset-x-3 bottom-3 text-center text-[#F2DDA6] ${c.font} text-base leading-snug`}>{c.line}</p>
          </div>
          <div className="px-4 pb-4 pt-3">
            <p className="font-serif text-xl text-ink">{c.title}</p>
            <p className="mt-0.5 font-display text-[0.58rem] uppercase tracking-[0.16em] text-ink-soft">{c.sub}</p>
            <p className="mt-2 font-display text-[0.62rem] uppercase tracking-[0.18em] text-maroon transition group-hover:translate-x-1">See designs →</p>
          </div>
        </button>
      ))}
    </div>
  );
}
