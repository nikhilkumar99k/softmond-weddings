"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { isLatin } from "@/lib/format";
import { Names, When } from "../scene/SceneHero";
import { useOpened } from "../scene/useOpened";
import { T } from "../Lang";
import { useGuest, useTheme, useWedding } from "../WeddingContext";
import RoadScene from "./RoadScene";
import Sprite from "./Sprite";
import TempleScene from "./TempleScene";
import { WORLDS } from "./worlds";

function HeroWords() {
  const w = useWedding();
  const guest = useGuest();
  return (
    <>
      {w.invocation && <p className={`${isLatin(w.invocation.title) ? "font-serif italic" : "font-deva"} mb-1 text-xl text-maroon`}>{w.invocation.title}</p>}
      <Names />
      <p className="mx-auto mb-3 mt-2 max-w-sm text-balance font-serif text-lg italic leading-snug text-ink">
        {guest ? <T en={`Dear ${guest}, together with our families we invite you to our wedding`} hi={`प्रिय ${guest}, परिवार सहित आप हमारे विवाह में सादर आमंत्रित हैं`} /> : <T en="Together with our families, we invite you to our wedding" hi="परिवार सहित आप हमारे विवाह में सादर आमंत्रित हैं" />}
      </p>
      <When />
    </>
  );
}

/** The first section stays in place for half a screen of scrolling while the guest walks into the scene. */
function Walk({ back, front, className = "" }: { back: ReactNode; front?: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const near = useTransform(scrollYProgress, [0, 1], [1, still ? 1 : 1.45]);
  const nearer = useTransform(scrollYProgress, [0, 1], [1, still ? 1 : 1.9]);
  const fade = useTransform(scrollYProgress, [0, 0.55], [1, still ? 1 : 0]);
  const rise = useTransform(scrollYProgress, [0, 0.6], [0, still ? 0 : -70]);
  return (
    <section ref={ref} id="home" aria-label="Invitation" className={`world-hero relative ${still ? "" : "h-[165svh]"} ${className}`}>
      <div className="world-stage sticky top-[var(--demo-bar,0px)] h-[calc(100svh-var(--demo-bar,0px)-var(--demo-foot,0px))] overflow-hidden">
        <motion.div className="world-focus absolute inset-0" style={{ scale: near }}>{back}</motion.div>
        {front && <motion.div aria-hidden="true" className="world-focus pointer-events-none absolute inset-0" style={{ scale: nearer, opacity: fade }}>{front}</motion.div>}
        <motion.div className="world-words absolute inset-x-0 bottom-0 px-4 pb-24 text-center" style={{ opacity: fade, y: rise }}>
          <HeroWords />
        </motion.div>
      </div>
    </section>
  );
}

export default function WorldHero() {
  const id = useTheme().art.world!;
  const { scene } = WORLDS[id];
  const opened = useOpened();
  if (id === "temple") return <Walk back={<TempleScene className="absolute inset-0" />} className="world-hero-temple" />;
  if (id === "road") return <Walk back={<RoadScene moving={opened} className="absolute inset-0" />} className="world-hero-road" />;
  return (
    <div style={{ "--to": scene!.to, "--to-wide": scene!.toWide, "--at": scene!.at } as CSSProperties}>
      <Walk
        back={
          <picture>
            <source media="(min-aspect-ratio: 1/1)" srcSet={`/worlds/${scene!.art}-wide.webp`} />
            <img src={`/worlds/${scene!.art}.webp`} alt={scene!.alt} fetchPriority="high" className="world-painting h-full w-full object-cover" />
          </picture>
        }
        front={
          id === "forest" ? (
            <Sprite name="forest-vine" className="absolute -left-2 -top-2 h-auto w-[min(94vw,38rem)]" />
          ) : undefined
        }
      />
    </div>
  );
}
