"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { BUSINESS, HERO_ORDER, inr } from "@/lib/site";
import { EASE } from "./motion";

const STEPS = [
  { t: "Choose a design", d: "Open the live demos and pick the one that feels like your wedding." },
  { t: "Share your details", d: "Fill the order form in about ten minutes, or send everything on WhatsApp." },
  { t: `Pay ${inr(BUSINESS.priceSite)}`, d: "Online by UPI, card or netbanking. You get an order ID and a summary by email." },
  { t: "Approve the preview", d: "We send a private preview on WhatsApp. Ask for any change you like." },
  { t: "Share your link", d: `Within ${BUSINESS.deliveryDays} days: one link for WhatsApp, Instagram or SMS.` },
];
const N = STEPS.length;
/** the five steps share the scroll up to END; after it, the couple arrives */
const END = 0.82;
/** lamps per side of the aisle, and how many times each passes by over the whole walk */
const LAMPS = 6;
const PASSES = 5;
/** how many steps the couple takes over the whole walk */
const STRIDES = 17;

const pad = (i: number) => String(i + 1).padStart(2, "0");

/**
 * How it works, as a walk: the couple (seen from behind) walks down a lamp-lit aisle towards a glowing
 * arch while the five steps go by, and arrives at it on the last one. The page is pinned while you scroll;
 * the couple only steps while you scroll, so the walk is yours.
 */
export function WalkScene() {
  const reduce = useReducedMotion();
  return reduce ? <WalkStill /> : <WalkPinned />;
}

function WalkPinned() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, "change", (v) => setActive(Math.min(N - 1, Math.max(0, Math.floor((v / END) * N)))));

  // each stride: a small rise and a sway, only while scrolling
  const bob = useTransform(p, (v) => -Math.abs(Math.sin(v * Math.PI * STRIDES)) * 10);
  const sway = useTransform(p, (v) => Math.sin(v * Math.PI * STRIDES) * 0.9);
  // the arrival: they walk up to the arch
  const coupleScale = useTransform(p, [0, END, 1], [1, 0.94, 0.56]);
  const coupleY = useTransform(p, [END, 1], ["0%", "-30%"]);
  // the arch comes closer
  const archScale = useTransform(p, [0, END, 1], [0.2, 0.5, 1]);
  // on phones it comes further down at the end, so it stays clear of the words above
  const narrow = useRef(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const set = () => (narrow.current = mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  const archY = useTransform(p, (v) => {
    const end = narrow.current ? 68 : 56;
    return `${v <= END ? (v / END) * 8 : 8 + ((v - END) / (1 - END)) * (end - 8)}%`;
  });
  const glow = useTransform(p, [0, END, 1], [0.35, 0.75, 1]);
  const bar = useTransform(p, [0, END], [0, 1]);

  return (
    <div ref={ref} className="relative h-[470vh] lg:h-[520vh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden [--hz:47%] lg:[--hz:40%]">
        {/* the far glow at the end of the aisle */}
        <motion.div aria-hidden="true" style={{ opacity: glow }} className="absolute inset-x-0 top-0 h-[var(--hz)] bg-[radial-gradient(42%_70%_at_50%_100%,rgba(241,165,50,.20),transparent_70%)]" />

        {/* the aisle: floor, red runner and its edges, in perspective */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 top-[var(--hz)]">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="walk-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgb(241 165 50)" stopOpacity=".16" />
                <stop offset="1" stopColor="rgb(241 165 50)" stopOpacity=".02" />
              </linearGradient>
              <linearGradient id="walk-runner" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="rgb(150 34 28)" stopOpacity=".05" />
                <stop offset=".55" stopColor="rgb(150 34 28)" stopOpacity=".32" />
                <stop offset="1" stopColor="rgb(150 34 28)" stopOpacity=".5" />
              </linearGradient>
            </defs>
            <polygon points="48.6,0 51.4,0 125,100 -25,100" fill="url(#walk-floor)" />
            <polygon points="49.5,0 50.5,0 76,100 24,100" fill="url(#walk-runner)" />
            <line x1="49.5" y1="0" x2="24" y2="100" stroke="rgb(241 165 50 / .35)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <line x1="50.5" y1="0" x2="76" y2="100" stroke="rgb(241 165 50 / .35)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <line x1="48.6" y1="0" x2="-25" y2="100" stroke="rgb(236 228 214 / .1)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <line x1="51.4" y1="0" x2="125" y2="100" stroke="rgb(236 228 214 / .1)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          {Array.from({ length: LAMPS }, (_, i) => (
            <Lamp key={`l${i}`} p={p} i={i} side={-1} />
          ))}
          {Array.from({ length: LAMPS }, (_, i) => (
            <Lamp key={`r${i}`} p={p} i={i + 0.5} side={1} />
          ))}
        </div>

        {/* the arch they are walking towards, with the mark at its crown */}
        <div aria-hidden="true" className="absolute left-1/2 top-[var(--hz)] h-[46svh] w-[30svh] -translate-x-1/2 -translate-y-full lg:h-[66vh] lg:w-[44vh]">
          <motion.div style={{ scale: archScale, y: archY }} className="relative h-full w-full origin-bottom">
            <motion.div style={{ opacity: glow }} className="absolute inset-0 rounded-t-full bg-[radial-gradient(70%_60%_at_50%_78%,rgba(255,206,120,.55),rgba(241,165,50,.16)_55%,transparent_80%)]" />
            <div className="absolute inset-0 rounded-t-full border border-b-0 border-marigold2/70" />
            <div className="absolute inset-[5%] bottom-0 rounded-t-full border border-b-0 border-marigold2/25" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/mark-gold.png" alt="" width={60} height={60} className="absolute left-1/2 top-[9%] w-[16%] -translate-x-1/2" />
          </motion.div>
        </div>

        {/* the couple, from behind, holding hands */}
        <div aria-hidden="true" className="absolute bottom-[58px] left-1/2 h-[46svh] -translate-x-1/2 sm:bottom-[64px] lg:bottom-0 lg:h-[62vh]">
          <motion.div style={{ scale: coupleScale, y: coupleY }} className="h-full origin-bottom">
            <motion.div style={{ y: bob, rotate: sway }} className="h-full origin-bottom">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/art/south_indian_wedding_walk_couple.webp"
                alt=""
                width={726}
                height={874}
                className="h-full w-auto max-w-none drop-shadow-[0_30px_40px_rgba(0,0,0,.55)] [clip-path:polygon(15%_0,90%_0,90%_28%,100%_28%,100%_100%,0_100%,0_28%,15%_28%)] [mask-image:linear-gradient(to_top,transparent,#000_14%)]"
              />
            </motion.div>
          </motion.div>
        </div>

        {/* words: the heading and the step you are on */}
        <div className="relative mx-auto flex h-full max-w-[88rem] flex-col px-5 pt-[84px] sm:px-8 lg:justify-center lg:pt-0">
          <div className="lg:max-w-[min(30rem,32vw)]">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="process-h" className="text-[0.95rem] text-ash lg:font-didone lg:text-[clamp(2.6rem,4.4vw,4.4rem)] lg:leading-[.95] lg:tracking-[-0.02em] lg:text-bone">
                Five steps to your link.
              </h2>
              <span className="tabular-nums text-[0.95rem] text-ash lg:hidden">
                {pad(active)} / {pad(N - 1)}
              </span>
            </div>
            {/* phones: a segmented progress line */}
            <div aria-hidden="true" className="mt-3 grid grid-cols-5 gap-1.5 lg:hidden">
              {STEPS.map((s, i) => (
                <span key={s.t} className="h-[2px] overflow-hidden rounded-full bg-bone/15">
                  <span className={`block h-full bg-marigold2 transition-transform duration-500 ${i <= active ? "translate-x-0" : "-translate-x-full"}`} />
                </span>
              ))}
            </div>
            <ol className="mt-6 grid lg:mt-14">
              {STEPS.map((s, i) => (
                <motion.li
                  key={s.t}
                  initial={false}
                  animate={{ opacity: i === active ? 1 : 0, y: i === active ? 0 : i < active ? -18 : 18 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="col-start-1 row-start-1"
                >
                  <span aria-hidden="true" className="display hidden text-[clamp(4.5rem,7vw,7rem)] leading-none text-transparent [-webkit-text-stroke:1px_rgb(241_165_50/0.85)] lg:block">
                    {pad(i)}
                  </span>
                  <h3 className="display text-[2.15rem] leading-[1.02] text-bone lg:mt-6 lg:font-ui lg:text-[1.7rem] lg:leading-tight lg:tracking-[-0.015em]">
                    <span className="sr-only">Step {i + 1}: </span>
                    {s.t}
                  </h3>
                  <p className="mt-2.5 max-w-[24rem] text-[1rem] leading-relaxed text-ash lg:mt-3 lg:text-[1.05rem]">{s.d}</p>
                </motion.li>
              ))}
            </ol>
            <Link href={HERO_ORDER} className="btn-gloss group mt-10 hidden w-max items-center gap-3 rounded-full py-2 pl-6 pr-2 text-[0.98rem] font-medium lg:inline-flex">
              Start my invitation
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#1a1206] text-marigold2 transition-transform duration-500 group-hover:rotate-45">
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5" /></svg>
              </span>
            </Link>
          </div>
        </div>

        {/* desktop: every step at a glance, with the walk's progress */}
        <div aria-hidden="true" className="absolute right-[max(2rem,calc((100vw-88rem)/2+2rem))] top-1/2 hidden -translate-y-1/2 lg:block">
          <div className="relative pl-6">
            <span className="absolute left-0 top-1 h-[calc(100%-0.5rem)] w-px bg-bone/15" />
            <motion.span style={{ scaleY: bar }} className="absolute left-0 top-1 h-[calc(100%-0.5rem)] w-px origin-top bg-marigold2" />
            <ul className="space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.t} className={`flex items-baseline gap-4 text-[0.98rem] transition-colors duration-500 ${i === active ? "text-bone" : i < active ? "text-ash" : "text-ash/40"}`}>
                  <span className={`tabular-nums text-[0.8rem] transition-colors duration-500 ${i <= active ? "text-marigold2" : ""}`}>{pad(i)}</span>
                  {s.t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/** a lamp on the aisle's edge: born at the horizon, it comes towards you as you walk */
function Lamp({ p, i, side }: { p: MotionValue<number>; i: number; side: -1 | 1 }) {
  // where it is on its way, 0 at the horizon and 1 at your feet; depth runs from 30 to 1
  const t = useTransform(p, (v) => {
    const x = i / LAMPS + v * PASSES;
    return x - Math.floor(x);
  });
  const near = useTransform(t, (u) => 1 / (30 - 29 * u));
  const top = useTransform(near, (q) => `${((q - 1 / 30) / (29 / 30)) * 100}%`);
  const left = useTransform(near, (q) => `${50 + side * 40 * q}%`);
  const scale = useTransform(near, (q) => 0.15 + q * 2.4);
  const opacity = useTransform(t, [0, 0.1, 0.88, 1], [0, 1, 1, 0]);
  return (
    <motion.span style={{ top, left, scale, opacity }} className="absolute block h-0 w-0">
      <span className="absolute -left-[6px] -top-[14px] block h-[12px] w-[12px] rounded-full bg-[#FFD58A] shadow-[0_0_16px_6px_rgba(241,165,50,.55),0_0_44px_16px_rgba(241,165,50,.18)]" />
      <span className="absolute -left-[9px] -top-[4px] block h-[5px] w-[18px] rounded-b-full bg-[#9a5a1c]" />
    </motion.span>
  );
}

/** reduced motion: the same steps, still */
function WalkStill() {
  return (
    <div className="mx-auto grid max-w-[88rem] gap-12 px-5 py-24 sm:px-8 lg:grid-cols-12 lg:py-32">
      <div className="lg:col-span-7">
        <h2 id="process-h" className="display text-[clamp(2.6rem,6vw,5.2rem)] text-bone">Five steps to your link.</h2>
        <ol className="mt-12 border-t border-bone/10">
          {STEPS.map((s, i) => (
            <li key={s.t} className="grid grid-cols-[3.5rem_1fr] gap-4 border-b border-bone/10 py-6">
              <span className="tabular-nums text-marigold2">{pad(i)}</span>
              <div>
                <h3 className="text-[1.35rem] text-bone">{s.t}</h3>
                <p className="mt-2 text-ash">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/art/south_indian_wedding_walk_couple.webp" alt="" width={726} height={874} loading="lazy" className="mx-auto w-full max-w-[22rem] self-end opacity-90 lg:col-span-5" />
    </div>
  );
}
