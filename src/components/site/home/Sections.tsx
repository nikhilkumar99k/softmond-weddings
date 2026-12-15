"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity, wrap, type MotionValue } from "framer-motion";
import { ceremonyForTag } from "@/data/ceremonies";
import { BUSINESS, HERO_DESIGN, inr } from "@/lib/site";
import { colorOf, themes, type Theme } from "@/lib/themes";
import IPhone from "../IPhone";
import { Phone, mixedColor } from "../Gallery";
import { EASE, useIntroDelay } from "./motion";
import { Peek } from "./Wedding";

/* ======================================================================================
   Hero device: the real Royal Palace demo, running live inside a phone
   ====================================================================================== */
const HERO_DEMO = `/demo/${HERO_DESIGN.theme}/?color=${HERO_DESIGN.color}`;

export function HeroDevice() {
  const introDelay = useIntroDelay();
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [shot, setShot] = useState(false); // the screenshot is on screen
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.76);
  useEffect(() => {
    const fit = () => box.current && setScale(box.current.clientWidth / 390);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  useEffect(() => {
    // the screenshot paints first (it is the fast first view); once the page has finished loading and the phone
    // is on screen, the real demo takes its place and plays its opening — on phones as on desktops.
    // Data saver and 2G keep the screenshot: the demo is about a megabyte.
    if (!shot || !box.current) return;
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (net?.saveData || /2g$/.test(net?.effectiveType ?? "")) return;
    let t = 0;
    const start = () => (t = window.setTimeout(() => setLive(true), 900));
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        if (document.readyState === "complete") start();
        else window.addEventListener("load", start, { once: true });
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(box.current);
    return () => {
      io.disconnect();
      window.removeEventListener("load", start);
      window.clearTimeout(t);
    };
  }, [shot]);

  return (
    <div className="relative mx-auto w-[min(64vw,300px)]">
      {/* the dulhan and the dulha, peeking out from behind the phone */}
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden="true"
          // they wait fully hidden behind the phone, then step out to either side
          initial={{ x: "0%", rotate: 0 }}
          animate={{ x: side === "left" ? "-58%" : "58%", rotate: side === "left" ? -7 : 7 }}
          transition={{ duration: 1.4, ease: EASE, delay: 1.1 + introDelay }}
          className={`pointer-events-none absolute bottom-[4%] z-0 h-[74%] ${side === "left" ? "left-0 origin-bottom-right" : "right-0 origin-bottom-left"}`}
          style={{ WebkitMaskImage: "linear-gradient(to top, transparent, #000 30%)", maskImage: "linear-gradient(to top, transparent, #000 30%)" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/art/${side === "left" ? "bride_north_indian_crimson_lehenga" : "groom_north_indian_ivory_sherwani"}.webp`} alt="" className="h-full w-auto max-w-none opacity-80" />
        </motion.div>
      ))}
      <div className="relative z-10">
      <IPhone movement="hero" tone="black" bar="#f6eedf" url="wedding-invitation.softmond.com">
        <div ref={box} className="absolute inset-0 bg-[#f6eedf]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={(img) => { if (img?.complete && img.naturalWidth) setShot(true); }}
            onLoad={() => setShot(true)}
            src={`/themes/${HERO_DESIGN.theme}-${HERO_DESIGN.color}.jpg`}
            alt="Royal Palace invitation on a phone"
            fetchPriority="high"
            className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-700 ${loaded ? "opacity-0" : "opacity-100"}`} />
          {live && (
            <iframe
              title="Royal Palace — live demo"
              src={HERO_DEMO}
              onLoad={() => setLoaded(true)}
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{ width: 390, height: 390 * (17 / 9), transform: `scale(${scale})` }}
              loading="lazy"
              tabIndex={-1}
              aria-hidden="true"
            />
          )}
          <Link href={HERO_DEMO} target="_blank" rel="noopener" data-cursor="Open demo" aria-label="Open the Royal Palace live demo in a new tab" className="absolute inset-0 z-10" />
        </div>
      </IPhone>
      </div>
      <p className="relative z-10 mt-4 text-center text-[0.9rem] text-ash lg:hidden">Tap the phone to open the live demo</p>
    </div>
  );
}

/* ======================================================================================
   Ceremony words, gliding past: solid and outlined, with the Softmond mark between them
   ====================================================================================== */
const WORDS = ["Haldi", "Mehendi", "Sangeet", "Nikah", "Anand Karaj", "Pheras", "Muhurtham", "Walima", "Reception"];

export function CeremonyMarquee() {
  // drifts on its own, then runs with the scroll: faster when you scroll fast, backwards when you scroll up
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const boost = useTransform(velocity, [-2000, 0, 2000], [-6, 0, 6], { clamp: false });
  const skew = useTransform(velocity, [-2500, 0, 2500], [7, 0, -7]);
  const dir = useRef(1);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const b = boost.get();
    if (b < 0) dir.current = -1;
    else if (b > 0) dir.current = 1;
    base.set(base.get() + dir.current * 2.2 * (delta / 1000) * (1 + Math.abs(b)));
  });
  const x = useTransform(base, (v) => `${wrap(-50, 0, -v)}%`);
  const row = (
    <div className="flex shrink-0 items-center gap-[4vw] pr-[4vw]">
      {WORDS.map((w, i) => (
        <span key={w} className="flex items-center gap-[4vw]">
          <span className={`display whitespace-nowrap text-[clamp(3.2rem,8.5vw,8rem)] ${i % 2 ? "text-transparent [-webkit-text-stroke:1px_rgb(236_228_214/0.55)]" : "text-bone"}`}>{w}</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/site/mark-gold.png" alt="" width={44} height={44} className="h-[clamp(1.6rem,3vw,2.75rem)] w-[clamp(1.6rem,3vw,2.75rem)] motion-safe:animate-[spin_14s_linear_infinite]" />
        </span>
      ))}
    </div>
  );
  return (
    <div className="relative overflow-hidden border-y border-bone/10 py-8 sm:py-10" aria-label="Every ceremony, from haldi to reception">
      <motion.div className="flex w-max motion-reduce:flex-wrap" style={{ x, skewX: skew }} aria-hidden="true">
        {row}
        {row}
      </motion.div>
    </div>
  );
}

/* ======================================================================================
   About: a statement that lights up word by word as it scrolls past
   ====================================================================================== */
function LitWord({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{word}</motion.span>{" "}
    </>
  );
}

export function ScrollLitText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 45%"] });
  const words = text.split(" ");
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {words.map((w, i) => (
        <LitWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />
      ))}
    </p>
  );
}

/* ======================================================================================
   Selected designs: one full-bleed panel per design, in that design's own night colours.
   Its name drifts across behind three phones as the panel scrolls by.
   ====================================================================================== */
const FEATURED = [
  { id: "royal-palace", ceremony: "Hindu", couple: "haldi_couple_umbrella" },
  { id: "mehfil", ceremony: "Nikah", couple: "nikah_dulha_dulhan" },
  { id: "phulkari", ceremony: "Punjabi", couple: "sangeet_couple_dholak_dancers" },
  { id: "cathedral", ceremony: "Christian", couple: "reception_couple_on_sofa_floral_arch" },
] as const;

const rgb = (s: string, a = 1) => `rgb(${s} / ${a})`;

function DesignPanel({ t, ceremony, couple, index }: { t: Theme; ceremony: string; couple: string; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : index % 2 ? ["-30%", "5%"] : ["5%", "-30%"]);
  const lift = useTransform(scrollYProgress, [0, 0.5, 1], reduce ? [0, 0, 0] : [80, 0, -60]);
  const night = t.colors.find((c) => c.dark) ?? t.colors[0];
  const day = t.colors.filter((c) => c.id !== night.id);
  const shown = [day[0] ?? night, night, day[1] ?? day[0] ?? night];
  const slug = ceremonyForTag(ceremony)?.slug;

  return (
    <article ref={ref} className="group/panel relative isolate overflow-hidden" style={{ backgroundColor: rgb(night.palette.paper) }}>
      <Peek art={couple} className="bottom-0 right-[-8%] h-[58%] w-auto md:right-[-1%]" from={{ y: "55%", rotate: 4 }} to={{ y: "10%", rotate: 0 }} opacity={0.42} />
      {/* the name, huge, drifting behind */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center">
        <motion.p style={{ x, color: rgb(night.palette.primary, 0.16) }} className="display select-none whitespace-nowrap text-[clamp(7rem,24vw,22rem)]">
          {t.name} {t.name}
        </motion.p>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_45%,transparent,rgba(12,11,10,.55))]" />

      <div className="relative mx-auto grid max-w-[88rem] gap-10 px-5 py-16 sm:px-8 md:grid-cols-12 md:items-center md:py-24">
        <motion.div style={{ y: lift }} className="relative mx-auto flex w-full max-w-[34rem] items-end justify-center md:order-2 md:col-span-7">
          {shown.map((c, i) => (
            <Link
              key={`${c.id}-${i}`}
              href={`/demo/${t.id}?color=${c.id}`}
              target="_blank"
              rel="noopener"
              data-cursor="Open demo"
              aria-label={`${t.name} in ${c.name}, live demo`}
              tabIndex={i === 1 ? 0 : -1}
              className={`relative block transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] ${
                i === 1 ? "z-10 w-[40%]" : `w-[31%] opacity-90 ${i === 0 ? "-mr-[6%] translate-y-6 -rotate-6 group-hover/panel:-translate-x-4 group-hover/panel:-rotate-[9deg]" : "-ml-[6%] translate-y-6 rotate-6 group-hover/panel:translate-x-4 group-hover/panel:rotate-[9deg]"}`
              }`}
            >
              <Phone theme={t} color={c.id} className={i === 1 ? "transition-transform duration-700 group-hover/panel:-translate-y-3" : ""} />
            </Link>
          ))}
        </motion.div>

        <div className="md:order-1 md:col-span-5">
          <p className="text-sm" style={{ color: rgb(night.palette.inkSoft) }}>
            {ceremony} wedding{t.tier === "Signature" ? ", signature design" : ""}
          </p>
          <h3 className="display mt-3 text-[clamp(2.8rem,6vw,5.5rem)]" style={{ color: rgb(night.palette.ink) }}>
            {t.name}
          </h3>
          <p className="mt-5 max-w-md text-[1.08rem] leading-relaxed" style={{ color: rgb(night.palette.inkSoft) }}>
            {t.tagline} In {t.colors.length} colours, light and dark.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href={`/demo/${t.id}?color=${night.id}`} target="_blank" rel="noopener" className="gloss press rounded-full px-5 py-3 text-[0.95rem] font-medium text-[#1a1206] hover:brightness-110" style={{ backgroundColor: rgb(night.palette.primary), "--gloss-glow": rgb(night.palette.primary, 0.5) } as React.CSSProperties}>
              Open live demo
            </Link>
            <Link href={`/order/?theme=${t.id}&color=${night.id}`} className="press rounded-full border px-5 py-3 text-[0.95rem] hover:bg-white/5" style={{ borderColor: rgb(night.palette.ink, 0.3), color: rgb(night.palette.ink) }}>
              Order this design
            </Link>
            {slug && (
              <Link href={`/designs/${slug}/`} className="px-2 py-3 text-[0.95rem] underline underline-offset-4" style={{ color: rgb(night.palette.inkSoft), textDecorationColor: rgb(night.palette.inkSoft, 0.4) }}>
                All {ceremony} designs
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export function DesignPanels() {
  return (
    <div>
      {FEATURED.map((f, i) => {
        const t = themes.find((x) => x.id === f.id);
        return t ? <DesignPanel key={f.id} t={t} ceremony={f.ceremony} couple={f.couple} index={i} /> : null;
      })}
    </div>
  );
}

/* ======================================================================================
   Ceremonies: an index of rows. On desktop a preview follows the pointer; on phones each row shows a thumbnail.
   ====================================================================================== */
const CEREMONIES = [
  { tag: "Hindu", title: "Hindu", sub: "North Indian and royal", line: "॥ श्री गणेशाय नमः ॥", img: "royal-palace-maroon-night", couple: ["indian_wedding_bride_dulhan", "indian_wedding_groom_dulha"] },
  { tag: "Nikah", title: "Nikah", sub: "Mehendi, nikah, walima", line: "بِسْمِ ٱللَّٰهِ", img: "mehfil-emerald", couple: ["bride_muslim_nikah_gharara_veil", "groom_muslim_nikah_black_velvet_achkan"] },
  { tag: "Punjabi", title: "Punjabi & Sikh", sub: "Chooda, jaggo, Anand Karaj", line: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ", img: "phulkari-phulkari", couple: ["sangeet_wedding_dance"] },
  { tag: "Christian", title: "Christian", sub: "Holy matrimony and reception", line: "Love is patient, love is kind", img: "cathedral-navy", couple: ["reception_couple_on_sofa_floral_arch"] },
  { tag: "South Indian", title: "South Indian", sub: "Muhurtham, kasavu, temple", line: "शुभ मुहूर्तम्", img: "kerala-kasavu", couple: ["bride_south_indian_kanchipuram_saree", "groom_south_indian_silk_veshti_angavastram"] },
];

export function CeremonyIndex() {
  const [active, setActive] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 200, damping: 25 });
  const y = useSpring(my, { stiffness: 200, damping: 25 });
  const reduce = useReducedMotion();
  const rows = useRef<(HTMLLIElement | null)[]>([]);
  // touch screens have no hover: the ceremony crossing the middle of the screen is the one that lights up
  useEffect(() => {
    if (!window.matchMedia("(hover: none)").matches) return;
    const mid = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(Number((e.target as HTMLElement).dataset.i))),
      { rootMargin: "-46% 0px -46% 0px" },
    );
    rows.current.forEach((r) => r && mid.observe(r));
    const away = new IntersectionObserver(([e]) => !e.isIntersecting && setActive(null));
    if (box.current) away.observe(box.current);
    return () => {
      mid.disconnect();
      away.disconnect();
    };
  }, []);

  return (
    <div
      ref={box}
      className="relative isolate"
      onPointerMove={(e) => {
        const r = box.current?.getBoundingClientRect();
        if (!r) return;
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      onPointerLeave={() => setActive(null)}
    >
      {/* the ceremony's couple, standing quietly behind the list */}
      <div aria-hidden="true" className="pointer-events-none absolute bottom-0 right-0 -z-10 h-full w-[88%] overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_40%)] md:right-[18%] md:h-[115%] md:w-[42%] md:overflow-visible md:[mask-image:none]">
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key={active}
              initial={{ opacity: 0, x: "12%" }}
              animate={{ opacity: 0.3, x: "0%" }}
              exit={{ opacity: 0, x: "-6%" }}
              transition={{ duration: 0.7, ease: EASE }}
              className="absolute inset-0 flex items-end justify-center gap-2"
              style={{ WebkitMaskImage: "linear-gradient(to top, transparent, #000 35%)", maskImage: "linear-gradient(to top, transparent, #000 35%)" }}
            >
              {CEREMONIES[active].couple.map((a) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={a} src={`/art/${a}.webp`} alt="" className="h-full w-auto max-w-none object-contain object-bottom" />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <ul className="border-t border-bone/10">
        {CEREMONIES.map((c, i) => (
          <li key={c.tag} ref={(el) => { rows.current[i] = el; }} data-i={i} className="border-b border-bone/10">
            <Link
              href={`/designs/${ceremonyForTag(c.tag)?.slug ?? ""}/`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              data-cursor="View"
              className="group flex items-center gap-4 py-5 sm:py-7"
            >
              <span className={`display flex-1 text-[clamp(2.2rem,6vw,5.2rem)] transition-all duration-500 ${active !== null && active !== i ? "text-bone/30" : "text-bone"} group-hover:translate-x-3 motion-reduce:transition-none`}>
                {c.title}
              </span>
              <span className="hidden w-64 text-right text-[0.95rem] text-ash md:block">
                {c.sub}
                <span className="mt-1 block text-bone/60">{c.line}</span>
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/themes/${c.img}.jpg`} alt="" loading="lazy" className="h-20 w-14 shrink-0 rounded-md object-cover object-top md:hidden" />
            </Link>
          </li>
        ))}
      </ul>

      {/* floating preview (desktop pointers only) */}
      {!reduce && (
        <motion.div aria-hidden="true" style={{ x, y }} className="pointer-events-none absolute left-0 top-0 z-10 hidden md:block">
          <AnimatePresence>
            {active !== null && (
              <motion.div
                key={active}
                initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/themes/${CEREMONIES[active].img}.jpg`} alt="" className="h-72 w-[10.5rem] rounded-xl object-cover object-top shadow-[0_40px_80px_-20px_rgba(0,0,0,.8)]" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

/* ======================================================================================
   What every invitation includes: an accordion list — open one to read it
   ====================================================================================== */
const INCLUDED = [
  { t: "A grand opening", d: "Palace doors, a sealed envelope or a card that lifts away, with music as it opens." },
  { t: "Every event, mapped", d: "Haldi to vidaai, each with its time, venue, Google Maps directions and add-to-calendar." },
  { t: "Both families", d: "Your elders and both families, with tap-to-call numbers for the people guests will ask for." },
  { t: "A live countdown", d: "Days, hours and minutes to the wedding, ticking on every guest's phone." },
  { t: "A greeting for each guest", d: "Send the link with “?to=Sharma Ji” and the invitation opens with their name." },
  { t: "Your language", d: "English with हिंदी or ਪੰਜਾਬੀ, switched with one tap. Nikah designs open with Bismillah." },
  { t: "Changes until the day", d: "Time or venue moved? Small corrections are free, and the same link updates for everyone." },
  { t: "A video for your status", d: `Add ${inr(BUSINESS.priceVideo)} and we record a vertical video of your invitation for WhatsApp status and Instagram reels.` },
];

export function IncludedList() {
  const [open, setOpen] = useState(0);
  return (
    <ul className="border-t border-bone/10">
      {INCLUDED.map((x, i) => {
        const on = open === i;
        return (
          <li key={x.t} className="border-b border-bone/10">
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="flex w-full items-center gap-6 py-5 text-left sm:py-6">
              <span className={`flex-1 text-[clamp(1.35rem,2.6vw,2.1rem)] tracking-[-0.015em] transition-colors duration-300 ${on ? "text-bone" : "text-bone/55 hover:text-bone"}`}>{x.t}</span>
              <span aria-hidden="true" data-on={on || undefined} className={`glass-icon relative h-9 w-9 shrink-0 rounded-full transition-transform duration-500 ${on ? "rotate-45" : ""}`}>
                <span className="absolute left-1/2 top-1/2 h-px w-3.5 -translate-x-1/2 -translate-y-1/2 bg-current" />
                <span className="absolute left-1/2 top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-current" />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} className="overflow-hidden">
                  <p className="max-w-xl pb-7 text-[1.05rem] leading-relaxed text-ash">{x.d}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

/* ======================================================================================
   Always in motion: columns of real invitations drifting at different speeds, a line of type over them
   ====================================================================================== */
export function MotionWall({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const speeds = [-180, 120, -260, 160, -140];
  const ys = [
    useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-speeds[0], speeds[0]]),
    useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-speeds[1], speeds[1]]),
    useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-speeds[2], speeds[2]]),
    useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-speeds[3], speeds[3]]),
    useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-speeds[4], speeds[4]]),
  ];
  const scale = useTransform(scrollYProgress, [0.15, 0.5], reduce ? [1, 1] : [0.86, 1]);
  const cols = [0, 1, 2, 3, 4].map((c) => themes.filter((_, i) => i % 5 === c).slice(0, 4));

  return (
    <section ref={ref} aria-labelledby="motion-h" className="relative h-[115vh] min-h-[44rem] overflow-hidden bg-night">
      <div aria-hidden="true" className="absolute inset-x-[-6%] top-[-12%] grid grid-cols-3 gap-3 sm:gap-5 md:grid-cols-5">
        {cols.map((col, c) => (
          <motion.div key={c} style={{ y: ys[c] }} className={`flex flex-col gap-3 sm:gap-5 ${c > 2 ? "max-md:hidden" : ""}`}>
            {col.map((t, i) => {
              const color = colorOf(t, mixedColor(t, i + c));
              return (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={t.id} src={`/themes/${t.id}-${color.id}.jpg`} alt="" loading="lazy" className="aspect-[9/17] w-full rounded-xl object-cover object-top opacity-55" />
              );
            })}
          </motion.div>
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_50%_at_50%_50%,rgba(12,11,10,.92),rgba(12,11,10,.55)_70%,rgba(12,11,10,.85))]" />
      <motion.div style={{ scale }} className="relative flex h-full items-center justify-center px-5 text-center">
        {children}
      </motion.div>
    </section>
  );
}
