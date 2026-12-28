"use client";

import AfterFirstScreen from "../AfterFirstScreen";
import OpeningShowcase from "../OpeningShowcase";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { fromEvent } from "@/lib/calendar";
import { PHONE } from "@/lib/firstPicture";
import { fileId } from "@/lib/format";
import type { WeddingEvent } from "@/lib/types";
import AddToCalendar from "../AddToCalendar";
import { T } from "../Lang";
import { Reveal } from "../ui";
import { useDemo, useTheme, useWedding } from "../WeddingContext";
import { Closing, Countdown, EventBody, Family, Marked, Title, Venue } from "../scene/SceneInvitation";
import Ambient from "./Ambient";
import RoadScene, { Car } from "./RoadScene";
import Sprite from "./Sprite";
import WorldHero from "./WorldHero";
import { WORLDS, type World } from "./worlds";

/** The page of the eight worlds: a scene to walk into, then the couple's sections, each in the world's own things. */

const useWorld = () => {
  const id = useTheme().art.world!;
  return { id, ...WORLDS[id] };
};

/** the scene's picture further down the page: a demo on a phone reuses the one from its first screen instead of downloading the wide one */
function Backdrop() {
  const w = useWorld();
  const demo = useDemo();
  if (!w.scene) return null;
  return (
    <picture>
      {demo && <source media={PHONE} srcSet={`/phone/worlds/${w.scene.art}.webp`} />}
      <img src={`/worlds/${w.scene.art}-wide.webp`} alt="" loading="lazy" className="h-full w-full object-cover" />
    </picture>
  );
}

function Piece({ name, className = "" }: { name: World["story"]; className?: string }) {
  if (name === "road") return <RoadScene moving className={`road-card relative mx-auto ${className}`} />;
  if (name === "window")
    return (
      <div className={`world-window relative mx-auto ${className}`}>
        <Backdrop />
      </div>
    );
  return <Sprite name={name} className={`world-piece mx-auto h-auto ${className}`} />;
}

function Divider() {
  const { divider, id } = useWorld();
  if (divider) return <Reveal><Sprite name={divider} className="mx-auto h-auto w-[min(76vw,25rem)]" /></Reveal>;
  if (id === "road") return <div aria-hidden="true" className="road-dashes mx-auto" />;
  if (id === "forest") return <Reveal><div aria-hidden="true" className="flex justify-center gap-10"><Sprite name="forest-butterfly2" className="world-flutter h-auto w-14" /><Sprite name="forest-butterfly" className="world-flutter h-auto w-16" /></div></Reveal>;
  return null;
}

/** the countdown over the scene itself, which slides more slowly than the page */
function Interlude() {
  const world = useWorld();
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["-14%", "14%"]);
  if (world.id === "road") return <Countdown />;
  return (
    <div ref={ref} className="world-interlude relative isolate flex min-h-[74svh] items-center justify-center overflow-hidden">
      <motion.div aria-hidden="true" className="absolute inset-x-0 -inset-y-[16%] -z-10" style={{ y }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {world.id === "temple" ? <img src="/scene/mandir.webp" alt="" loading="lazy" className="h-full w-full object-cover" /> : <Backdrop />}
      </motion.div>
      <div aria-hidden="true" className="world-veil absolute inset-0 -z-10" />
      <div className="w-full"><Countdown /></div>
    </div>
  );
}

function Story() {
  const w = useWedding();
  const { story } = useWorld();
  return (
    <section id="story" aria-label="Our story" className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 sm:py-28 lg:grid-cols-2 lg:gap-16">
      <Reveal>
        <Piece name={story} className="world-story" />
      </Reveal>
      <div>
        <Title en="A New Beginning" hi="एक नई शुरुआत" />
        <Reveal className="mx-auto mt-6 max-w-xl text-balance text-center font-serif text-xl leading-relaxed text-ink-soft">
          {w.story.map((p, i) => (
            <p key={i} className={i ? "mt-4" : ""}>
              <T en={<Marked text={p.en} />} hi={<Marked text={p.hi || p.en} />} />
            </p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

/* ---- the marker that stands beside each event ---- */
const Blossom = ({ s = 1, x = 0, y = 0 }: { s?: number; x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g className="world-bloom">
      {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 0C-13 -9 -13 -25 -3 -30L0 -26L3 -30C13 -25 13 -9 0 0Z" transform={`rotate(${a})`} fill="#f6b7cb" stroke="#e58aa8" strokeWidth=".8" />)}
      {[36, 108, 180, 252, 324].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 0V-11" stroke="#c24d74" strokeWidth="1" /><circle cy="-12" r="1.6" fill="#f3c04b" /></g>)}
    </g>
  </g>
);

function Marker({ e, i, n }: { e: WeddingEvent; i: number; n: number }) {
  const { id } = useWorld();
  const [d, m] = e.dateLabel.split(" ");
  const [dHi, mHi] = e.dateLabelHi.split(" ");
  if (id === "ruby") {
    const [h, min] = (e.start || "12:00").split(":").map(Number);
    return (
      <svg viewBox="-50 -50 100 100" className="h-20 w-20 lg:h-28 lg:w-28" aria-hidden="true">
        <circle r="48" fill="rgb(var(--c-ivory))" stroke="rgb(var(--c-gold))" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, k) => <path key={k} d="M0 -42V-37" stroke="rgb(var(--c-gold-light))" strokeWidth={k % 3 ? 1.2 : 2.6} transform={`rotate(${k * 30})`} />)}
        {/* no time given: a clock face without hands */}
        {e.start && (
          <>
            <g className="world-hand" style={{ "--turn": `${((h % 12) + min / 60) * 30}deg` } as CSSProperties}><path d="M0 6V-22" stroke="rgb(var(--c-maroon))" strokeWidth="4.5" strokeLinecap="round" /></g>
            <g className="world-hand" style={{ "--turn": `${min * 6 + 720}deg` } as CSSProperties}><path d="M0 8V-33" stroke="rgb(var(--c-maroon))" strokeWidth="2.6" strokeLinecap="round" /></g>
          </>
        )}
        <circle r="4" fill="rgb(var(--c-gold))" />
      </svg>
    );
  }
  if (id === "temple") return <div className="world-lit w-20 lg:w-32"><Sprite name="mandir-diya" className="h-auto w-full" /></div>;
  if (id === "forest") return <div className="world-lit world-sway w-11 lg:w-16"><Sprite name="raj-lantern" className="h-auto w-full" /></div>;
  if (id === "rajasthan") return <div className="w-[4.8rem] lg:w-44"><Sprite name="raj-jharokha" className="h-auto w-full drop-shadow-[0_12px_14px_rgba(80,30,10,.3)]" /></div>;
  if (id === "midnight") {
    // from a thin crescent to the full moon on the last day
    const f = n === 1 ? 1 : 0.22 + (0.78 * i) / (n - 1);
    const rx = 40 * Math.abs(1 - 2 * f);
    return (
      <svg viewBox="-50 -50 100 100" className="world-moon h-20 w-20 lg:h-28 lg:w-28" aria-hidden="true">
        <circle r="40" fill="rgb(var(--c-champagne))" stroke="rgb(var(--c-gold) / .5)" />
        <path d={`M0 -40A40 40 0 0 1 0 40A${rx} 40 0 0 ${f > 0.5 ? 1 : 0} 0 -40Z`} fill="#f6e7bf" />
        <g fill="#d9c48d" opacity=".45"><circle cx="17" cy="-12" r="6" /><circle cx="25" cy="10" r="4" /><circle cx="9" cy="19" r="5" /></g>
      </svg>
    );
  }
  if (id === "cherry")
    return (
      <svg viewBox="-60 -50 120 100" className="h-20 w-24 overflow-visible lg:h-28 lg:w-36" aria-hidden="true">
        <path d="M-60 26C-30 20 -14 10 4 -4S40 -26 60 -30" stroke="#7a4a3c" strokeWidth="4" fill="none" strokeLinecap="round" />
        <Blossom s={1.05} x={-4} y={2} /><Blossom s={0.62} x={36} y={-24} /><Blossom s={0.5} x={-40} y={20} />
      </svg>
    );
  if (id === "road")
    return (
      <div className="milestone" aria-hidden="true">
        <span className="milestone-cap"><T en={m.slice(0, 3)} hi={mHi} /></span>
        <span className="milestone-day"><T en={d} hi={dHi} /></span>
      </div>
    );
  return null;
}

function EventItem({ e, i, n }: { e: WeddingEvent; i: number; n: number }) {
  const { id } = useWorld();
  const ref = useRef<HTMLLIElement>(null);
  const lit = useInView(ref, { once: true, margin: "0px 0px -32% 0px" });
  const marker = Marker({ e, i, n });
  return (
    <li ref={ref} data-lit={lit || undefined} className={`trail-item ${i % 2 ? "trail-odd" : ""}`}>
      {id === "ivory" ? <Sprite name="ivory-arch" className="ivory-event-arch" /> : <div className="trail-marker">{marker}</div>}
      <div className="trail-body">
        <p className="font-display text-base text-maroon">
          <T en={`${e.day}, ${e.dateLabel}`} hi={`${e.dayHi}, ${e.dateLabelHi}`} />
        </p>
        <EventBody e={e} />
      </div>
    </li>
  );
}

function Events() {
  const w = useWedding();
  const { id, events } = useWorld();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 68%", "end 62%"] });
  const top = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <section id="events" aria-label="Wedding events" className="px-4 py-20 sm:py-28">
      <Title en={events.en} hi={events.hi} />
      <ol ref={ref} className={`trail trail-${id}`}>
        <li aria-hidden="true" role="presentation" className="trail-line">
          <motion.span className="trail-done" style={{ scaleY: scrollYProgress }} />
          {id === "road" && (
            <motion.span className="trail-car" style={{ top }}>
              <Car className="h-auto w-full" />
            </motion.span>
          )}
        </li>
        {w.events.map((e, i) => (
          <EventItem key={e.id} e={e} i={i} n={w.events.length} />
        ))}
      </ol>
      {w.events.length > 1 && (
        <Reveal className="mt-12 text-center">
          <AddToCalendar items={w.events.map((e) => fromEvent(e, w))} filename={`${fileId(w)}-all-events.ics`} label={<T en="Add All Events" hi="सभी कार्यक्रम जोड़ें" />} dropUp />
        </Reveal>
      )}
    </section>
  );
}

const Wrap = ({ children, style }: { children: ReactNode; style: CSSProperties }) => <div className="world" style={style}>{children}</div>;

export default function WorldInvitation() {
  const world = useWorld();
  return (
    <Wrap style={{ "--reveal": `${world.reveal}s` } as CSSProperties}>
      {world.ambient && (
        <AfterFirstScreen>
          <Ambient kind={world.ambient} />
        </AfterFirstScreen>
      )}
      <main>
        <WorldHero />
        <div className="world-page relative z-10">
          <Interlude />
          <OpeningShowcase />
          <Story />
          <Divider />
          <Events />
          <Family art={world.family && <Piece name={world.family} className="mb-6 w-[min(60vw,17rem)]" />} />
          <Venue />
        </div>
      </main>
      <Closing blessings art={<Reveal><Piece name={world.closing} className="world-closing" /></Reveal>} />
    </Wrap>
  );
}
