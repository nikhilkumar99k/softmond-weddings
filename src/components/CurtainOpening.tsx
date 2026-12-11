"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkle as SparkleIcon } from "lucide-react";
import { dotDate, isLatin, mainEventOf, names } from "@/lib/format";
import { useGuest, useTheme, useWedding } from "./WeddingContext";
import Art, { GoldDivider } from "./Art";
import { T } from "./Lang";
import Sparkles, { Star } from "./Sparkles";

/**
 * Opening for Rose Velvet: heavy red velvet curtains under a swagged pelmet.
 * Tap the wax seal (or the curtains) → the seal breaks with a burst of glitter, the two drapes
 * gather to the sides and the stage behind (the couple's names in red roses) comes forward.
 * Only transform and opacity animate, so it stays smooth on phones.
 */

const EASE = [0.65, 0, 0.35, 1] as const;
/** the drapes are drawn back briskly, then settle softly at the sides */
const DRAW = [0.5, 0, 0.15, 1] as const;
/** fixed curtain colours: the drapes are red velvet in every colour option */
const GOLD = "#EBD195";
const BLUSH = "#F7CDD3";

/** glitter that bursts from the seal when it breaks */
const BURST = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 + (i % 2 ? 0.18 : -0.12);
  const d = 70 + ((i * 37) % 60);
  return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 8 + ((i * 5) % 9), tone: (["gold", "white", "rose", "gold"] as const)[i % 4] };
});

export default function CurtainOpening({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  const w = useWedding();
  const { art } = useTheme();
  const guest = useGuest();
  const [first, second] = names(w);
  const reduce = useReducedMotion();
  const frame = art.frame.kind === "inside" ? art.frame : null;

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* ---------- the stage behind the curtains ---------- */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center"
        style={{ background: "radial-gradient(60% 46% at 50% 48%, rgb(var(--c-wash) / 0.55), rgb(var(--c-paper)) 72%)" }}
        initial={false}
        animate={reduce ? { opacity: 1 } : { scale: opening ? 1.04 : 0.9, opacity: opening ? 1 : 0.85 }}
        transition={{ duration: 2.4, ease: EASE, delay: opening ? 0.5 : 0 }}
      >
        <Sparkles count={32} mobileCount={20} className="absolute inset-0" />
        {frame && (
          <div className="relative w-[min(118vw,600px)]" style={{ aspectRatio: frame.ratio }}>
            <Art name={frame.art} priority sizes="(min-width: 640px) 600px, 118vw" className="absolute inset-0 h-full w-full" />
            <div
              className="absolute flex flex-col items-center justify-center [container-type:inline-size]"
              style={{ left: `${frame.box[0]}%`, top: `${frame.box[1]}%`, width: `${frame.box[2]}%`, height: `${frame.box[3]}%` }}
            >
              <p className="font-script leading-[1.05] text-[rgb(var(--c-on-art))]" style={{ fontSize: `${frame.nameCqw}cqw` }}>
                <T en={first.en} hi={first.hi} />
              </p>
              <p className="font-serif italic leading-tight text-[#9C7A3C]" style={{ fontSize: `${frame.nameCqw * 0.42}cqw` }}>
                <T en="weds" hi="संग" />
              </p>
              <p className="font-script leading-[1.05] text-[rgb(var(--c-on-art))]" style={{ fontSize: `${frame.nameCqw}cqw` }}>
                <T en={second.en} hi={second.hi} />
              </p>
            </div>
          </div>
        )}
        <GoldDivider className="mt-1 w-48" />
        <p className="mt-2 font-display text-sm font-light tracking-[0.25em] text-ink">{dotDate(mainEventOf(w))}</p>
        <p className="mt-1 font-serif text-lg italic text-ink-soft">
          <T en={w.city} hi={w.cityHi} />
        </p>
      </motion.div>

      {/* ---------- the two velvet drapes ---------- */}
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden="true"
          className={`velvet-drape absolute inset-y-0 w-[51%] ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
          style={{ willChange: "transform" }}
          initial={false}
          animate={reduce ? { opacity: opening ? 0 : 1 } : opening ? { scaleX: 0.13, opacity: [1, 1, 0] } : { scaleX: 1, opacity: 1 }}
          transition={reduce ? { duration: 0.6 } : { scaleX: { duration: 1.9, ease: DRAW, delay: 0.4 }, opacity: { duration: 2.9, times: [0, 0.8, 1], delay: 0.4 } }}
        >
          {/* the seam edge falls into shadow, the outer edge catches the light */}
          <div className={`absolute inset-y-0 w-10 ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"} from-black/50 to-transparent`} />
          {/* a slow sheen sliding over the velvet */}
          <div className="velvet-sheen absolute inset-0" />
          <div className="velvet-fringe absolute inset-x-0 bottom-0" />
        </motion.div>
      ))}

      {/* soft spotlight from above, on the closed curtains */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(55% 60% at 50% 30%, rgba(255,196,186,0.2), transparent 70%)" }}
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.8 }}
      />

      {/* glitter on the curtains */}
      <motion.div className="pointer-events-none absolute inset-0" animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: 0.6, delay: opening ? 0.6 : 0 }}>
        <Sparkles count={34} mobileCount={22} className="absolute inset-0" area={[4, 12, 92, 84]} />
      </motion.div>

      {/* ---------- the swagged pelmet with gold trim and tassels ---------- */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10"
        initial={false}
        animate={reduce ? { opacity: opening ? 0 : 1 } : { y: opening ? "-105%" : "0%" }}
        transition={{ duration: 1.1, ease: EASE, delay: opening ? 1.7 : 0 }}
      >
        <Pelmet />
      </motion.div>

      {/* ---------- words on the closed curtains ---------- */}
      <motion.div
        className="pointer-events-none absolute inset-x-0 top-[clamp(6.5rem,17vh,10rem)] z-10 flex flex-col items-center px-6 text-center"
        animate={{ opacity: opening ? 0 : 1, y: opening ? -12 : 0 }}
        transition={{ duration: 0.5 }}
      >
        {w.invocation && (
          <p className={`${isLatin(w.invocation.title) ? "font-serif italic" : "font-deva"} text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,.6)]`} style={{ color: GOLD }}>
            {w.invocation.title}
          </p>
        )}
        <p className="mt-2 font-display text-xs uppercase tracking-[0.3em] drop-shadow-[0_2px_4px_rgba(0,0,0,.7)] sm:text-sm" style={{ color: BLUSH }}>
          <T en="You are cordially invited" hi="आप सादर आमंत्रित हैं" />
        </p>
        {guest && (
          <p className="mt-1 font-serif text-lg italic drop-shadow-[0_2px_4px_rgba(0,0,0,.7)]" style={{ color: BLUSH }}>
            <T en={`Dear ${guest}`} hi={`प्रिय ${guest}`} />
          </p>
        )}
        <p className="mt-3 font-script text-[clamp(2.4rem,11vw,3.6rem)] leading-[1.1] drop-shadow-[0_3px_6px_rgba(0,0,0,.65)]" style={{ color: GOLD }}>
          <T en={`${first.en} & ${second.en}`} hi={`${first.hi} & ${second.hi}`} />
        </p>
      </motion.div>

      {/* the curtains themselves are a button too */}
      <button
        type="button"
        onClick={onOpen}
        disabled={opening}
        aria-label="Open the curtains"
        className="absolute inset-0 z-[5] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#EBD195]"
      />

      {/* ---------- the wax seal on the seam ---------- */}
      <div className="pointer-events-none absolute left-1/2 top-[55%] z-20 w-[min(26vw,7.5rem)] -translate-x-1/2 -translate-y-1/2">
        <motion.button
          type="button"
          onClick={onOpen}
          disabled={opening}
          aria-label="Break the seal and open the curtains"
          className="pointer-events-auto block w-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EBD195] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
          initial={{ scale: 1.9, opacity: 0, rotate: -25 }}
          animate={
            opening
              ? { scale: [1, 1.12, 0.6], opacity: [1, 1, 0], rotate: [0, -6, 18], transition: { duration: 0.6, ease: "easeInOut" } }
              : { scale: 1, opacity: 1, rotate: 0, transition: { type: "spring", stiffness: 260, damping: 13, delay: 0.5 } }
          }
          whileHover={opening ? undefined : { scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
        >
          <Art name="royal_red_dark_gold_wax_seal" priority sizes="140px" className="h-auto w-full drop-shadow-[0_10px_16px_rgba(0,0,0,.55)]" />
        </motion.button>
        {/* glitter burst as the seal breaks */}
        {opening && !reduce && (
          <div className="absolute left-1/2 top-[38%]">
            {BURST.map((b, i) => (
              <motion.span
                key={i}
                className="absolute -ml-2 -mt-2 block"
                initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
                animate={{ x: b.x * 1.6, y: b.y * 1.6, scale: [0.2, 1.2, 0.4], opacity: [1, 1, 0], rotate: 90 }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              >
                <Star tone={b.tone} style={{ width: b.s, height: b.s }} />
              </motion.span>
            ))}
          </div>
        )}
      </div>

      {/* ---------- call to action ---------- */}
      <motion.div
        className="absolute inset-x-0 bottom-[max(2.2rem,7vh)] z-20 flex flex-col items-center px-6 text-center"
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >
        <button type="button" onClick={onOpen} disabled={opening} className="curtain-cta btn">
          <SparkleIcon className="h-4 w-4" aria-hidden="true" />
          <T en="Open the Curtains" hi="पर्दा खोलें" />
        </button>
        <p className="mt-2 font-serif text-base italic drop-shadow-[0_2px_4px_rgba(0,0,0,.7)]" style={{ color: BLUSH }}>
          <T en="Tap the seal · best with sound on" hi="मुहर पर टैप करें · आवाज़ के साथ देखें" />
        </p>
      </motion.div>
    </div>
  );
}

/** A velvet pelmet with three swags, a gold braid along their edge and gold tassels between them. */
function Pelmet() {
  const swags = [0, 1, 2];
  const edge = swags.map((i) => `${i === 0 ? "M0,24" : ""} Q${i * 100 + 50},64 ${i * 100 + 100},24`).join(" ");
  return (
    <div className="relative h-[clamp(4.5rem,13vh,7.5rem)] w-full">
      <svg viewBox="0 0 300 70" preserveAspectRatio="none" className="absolute inset-0 h-full w-full drop-shadow-[0_8px_10px_rgba(0,0,0,.5)]">
        <defs>
          <linearGradient id="pelmet-v" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2A030A" />
            <stop offset="0.45" stopColor="#7E0C1F" />
            <stop offset="0.8" stopColor="#A8172E" />
            <stop offset="1" stopColor="#5C0816" />
          </linearGradient>
          <linearGradient id="pelmet-g" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#8C6A32" />
            <stop offset="0.25" stopColor="#E9CF8F" />
            <stop offset="0.5" stopColor="#B8925A" />
            <stop offset="0.75" stopColor="#F3E2B3" />
            <stop offset="1" stopColor="#8C6A32" />
          </linearGradient>
        </defs>
        <path d={`M0,0 H300 V24 ${swags.map((i) => `Q${300 - i * 100 - 50},64 ${300 - i * 100 - 100},24`).join(" ")} Z`} fill="url(#pelmet-v)" />
        {/* folds inside each swag */}
        {swags.map((i) => (
          <g key={i} fill="none" stroke="#2A030A" strokeOpacity="0.45" strokeWidth="1.2" vectorEffect="non-scaling-stroke">
            <path d={`M${i * 100 + 8},24 Q${i * 100 + 50},50 ${i * 100 + 92},24`} />
            <path d={`M${i * 100 + 18},20 Q${i * 100 + 50},38 ${i * 100 + 82},20`} />
          </g>
        ))}
        <rect x="0" y="0" width="300" height="9" fill="#3A0610" />
        <rect x="0" y="8" width="300" height="1.6" fill="url(#pelmet-g)" />
        <path d={edge} fill="none" stroke="url(#pelmet-g)" strokeWidth="3" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* tassels where the swags meet */}
      {["0%", "33.333%", "66.666%", "100%"].map((left, i) => (
        <span key={i} className="absolute top-[30%] -ml-[7px] block w-[14px]" style={{ left }}>
          <span className="mx-auto block h-3 w-3 rounded-full bg-[radial-gradient(circle_at_35%_35%,#F6E6B8,#B8925A_60%,#7A5A26)]" />
          <span className="tassel mx-auto -mt-0.5 block h-7 w-[11px] rounded-b-[5px] sm:h-9" />
        </span>
      ))}
    </div>
  );
}
