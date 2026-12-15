"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

type Pose = { x?: string; y?: string; rotate?: number };

/** Pixel sizes of the peeking art. Without them a lazy image has no width before it loads, and one that
 *  starts outside its clipped section is never seen by the browser, so it never loads. */
const ART_SIZE: Record<string, [number, number]> = {
  indian_wedding_bride_dulhan: [371, 801],
  indian_wedding_groom_dulha: [479, 800],
  dulha_dulhan_varmala: [776, 938],
  south_indian_bride_groom_kanchipuram: [641, 886],
  mehendi_bride_friends: [853, 534],
  sangeet_wedding_dance: [700, 674],
  haldi_couple_umbrella: [884, 886],
  nikah_dulha_dulhan: [833, 966],
  sangeet_couple_dholak_dancers: [708, 896],
  reception_couple_on_sofa_floral_arch: [756, 962],
};

/**
 * Wedding characters in the BACKGROUND: anchored at an edge of their section, they peek in as the section
 * scrolls into view, faded into the night so the content in front stays readable.
 * The section must be `relative isolate overflow-clip` (Peek sits at -z-10 inside it).
 */
export function Peek({
  art,
  alt = "",
  className = "",
  from = { y: "45%" },
  to = { y: "8%" },
  fade = "bottom",
  opacity = 0.55,
}: {
  art: string | string[];
  alt?: string;
  className?: string;
  from?: Pose;
  to?: Pose;
  fade?: "bottom" | "left" | "right" | "none";
  opacity?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 55%"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.5 });
  const x = useTransform(p, [0, 1], reduce ? [to.x ?? "0%", to.x ?? "0%"] : [from.x ?? "0%", to.x ?? "0%"]);
  const y = useTransform(p, [0, 1], reduce ? [to.y ?? "0%", to.y ?? "0%"] : [from.y ?? "0%", to.y ?? "0%"]);
  const rotate = useTransform(p, [0, 1], reduce ? [to.rotate ?? 0, to.rotate ?? 0] : [from.rotate ?? 0, to.rotate ?? 0]);
  const mask = {
    bottom: "linear-gradient(to top, transparent 0%, #000 38%)",
    left: "linear-gradient(to right, transparent 0%, #000 45%)",
    right: "linear-gradient(to left, transparent 0%, #000 45%)",
    none: "none",
  }[fade];
  const list = Array.isArray(art) ? art : [art];
  return (
    <div ref={ref} aria-hidden={alt ? undefined : true} className={`pointer-events-none absolute -z-10 ${className}`}>
      <motion.div style={{ x, y, rotate, opacity, WebkitMaskImage: mask, maskImage: mask }} className="flex h-full items-end justify-center">
        {list.map((a, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={a} src={`/art/${a}.webp`} alt={i === 0 ? alt : ""} width={ART_SIZE[a]?.[0]} height={ART_SIZE[a]?.[1]} loading="lazy" className="h-full w-auto max-w-none object-contain object-bottom [filter:brightness(.92)_saturate(.95)]" />
        ))}
      </motion.div>
    </div>
  );
}

/**
 * The editorial portrait (mehendi hands): a small framed window that grows to a full-height portrait as you
 * scroll, while the words around it part. Sized to the screen's height, so the 896 × 1200 photo stays sharp.
 */
export function HandsScene() {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.4 });
  const m = <T,>(input: number[], output: T[], still: T) => useTransform(p, input, reduce ? input.map(() => still) : output); // eslint-disable-line react-hooks/rules-of-hooks

  const size = m([0.05, 0.6], [0.34, 1], 1);
  const radius = m([0.05, 0.6], [999, 0], 0);
  const zoom = m([0.05, 0.75], [1.35, 1], 1);
  const leftX = m([0.05, 0.6], ["0%", "-60%"], "0%");
  const rightX = m([0.05, 0.6], ["0%", "60%"], "0%");
  const words = m([0.4, 0.62], [1, 0], 0);
  const caption = m([0.66, 0.85], [0, 1], 1);
  const captionY = m([0.66, 0.85], [30, 0], 0);
  const scale = useTransform(size, (v) => `scale(${v})`);

  return (
    <section ref={ref} aria-labelledby="hands-h" className={`relative ${reduce ? "" : "h-[260vh]"}`}>
      <div className={`${reduce ? "relative py-24" : "sticky top-0 h-[100svh]"} flex items-center justify-center overflow-hidden bg-night`}>
        <motion.p aria-hidden="true" style={{ x: leftX, opacity: words }} className="display absolute left-[4vw] top-1/2 z-10 -translate-y-1/2 text-[clamp(2.6rem,6vw,6.6rem)] text-bone max-md:left-5 max-md:top-[12%] max-md:translate-y-0">
          Every
          <br />
          detail,
        </motion.p>
        <motion.p aria-hidden="true" style={{ x: rightX, opacity: words }} className="display absolute right-[4vw] top-1/2 z-10 -translate-y-1/2 text-right text-[clamp(2.6rem,6vw,6.6rem)] text-bone max-md:bottom-[12%] max-md:right-5 max-md:top-auto max-md:translate-y-0">
          for the
          <br />
          two of you.
        </motion.p>

        {/* the portrait: grows from a small arched window to the full height of the screen */}
        <motion.div
          style={{ transform: scale, borderTopLeftRadius: radius, borderTopRightRadius: radius }}
          className="relative aspect-[896/1200] h-[100svh] max-w-[100vw] overflow-hidden will-change-transform"
        >
          <motion.img
            src="/art/couple_holding_hands_editorial_portrait.webp"
            alt="A couple holding hands — her mehendi, his velvet sherwani"
            loading="lazy"
            style={{ scale: zoom }}
            className="h-full w-full object-cover"
          />
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-night/90 to-transparent" />
        </motion.div>

        <motion.div style={{ opacity: caption, y: captionY }} className="absolute inset-x-0 bottom-[8vh] z-10 px-5 text-center">
          <h2 id="hands-h" className="display mx-auto max-w-3xl text-balance text-[clamp(2rem,4.4vw,4rem)] text-bone">
            Your names, your families, your day.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[1.02rem] leading-relaxed text-bone/75">Every invitation is made for one couple, and changed until it feels like yours.</p>
        </motion.div>
      </div>
    </section>
  );
}

/** A thin marigold line along the top of the screen: how far down the page you are */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  return <motion.div aria-hidden="true" style={{ scaleX: x }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-marigold2" />;
}
