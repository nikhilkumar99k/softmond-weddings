"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import Lenis from "lenis";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** extra delay for first-screen animations while the home intro is playing (see Intro.tsx) */
export function useIntroDelay() {
  const [d] = useState(() => (typeof document !== "undefined" && document.documentElement.dataset.intro === "play" ? 1.25 : 0));
  return d;
}

/**
 * Smooth, weighted scrolling (Lenis) for Softmond's own pages. Off for people who prefer reduced motion,
 * and it leaves touch scrolling native. In-page links (#designs…) glide instead of jumping.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), anchors: { offset: -72 } });
    let id = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      id = requestAnimationFrame(raf);
    };
    id = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(id);
      lenis.destroy();
    };
  }, []);
  return null;
}

/**
 * A soft ring that trails the pointer (mouse and trackpad only). Over anything with data-cursor="Label"
 * it grows into a marigold disc that names what a click does ("Open demo", "View").
 * The normal pointer stays visible, so nothing gets harder to use.
 */
export function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 500, damping: 40, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 500, damping: 40, mass: 0.6 });
  const [label, setLabel] = useState<string | null>(null);
  const [on, setOn] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    setOn(true);
    let px = -100;
    let py = -100;
    // what's under the pointer — checked on move, and again on scroll (the page moves under a still pointer)
    const check = () => {
      const el = document.elementFromPoint(px, py)?.closest("[data-cursor]");
      setLabel(el ? el.getAttribute("data-cursor") || "" : null);
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      x.set(px);
      y.set(py);
      check();
    };
    window.addEventListener("scroll", check, { passive: true });
    const leave = () => {
      x.set(-100);
      y.set(-100);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", check);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [reduce, x, y]);

  if (!on) return null;
  const big = label !== null;
  return (
    <motion.div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[90]" style={{ x: sx, y: sy }}>
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2 rounded-full"
        animate={{
          width: big ? 96 : 30,
          height: big ? 96 : 30,
          backgroundColor: big ? "rgba(241,165,50,1)" : "rgba(241,165,50,0)",
          borderColor: big ? "rgba(241,165,50,1)" : "rgba(236,228,214,0.45)",
        }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        style={{ borderWidth: 1, borderStyle: "solid", display: "flex", alignItems: "center", justifyContent: "center" }}
      >
        <motion.span animate={{ opacity: big && label ? 1 : 0, scale: big ? 1 : 0.6 }} className="whitespace-nowrap font-ui text-[0.8rem] font-medium text-[#1a1206]">
          {label}
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

/**
 * A heading whose words rise out of a mask one after another as it scrolls into view.
 * Screen readers get the sentence whole. (The home hero's headline does the same in CSS: see .hero-word.)
 */
export function RiseText({ text, className = "", delay = 0, stagger = 0.06, as: Tag = "h2" }: { text: string; className?: string; delay?: number; stagger?: number; as?: "h1" | "h2" | "h3" }) {
  const words = text.split(" ");
  const MotionTag = motion[Tag];
  return (
    <MotionTag className={className} aria-label={text} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-10% 0px" }} transition={{ staggerChildren: stagger, delayChildren: delay }}>
      {words.map((w, i) => (
        <span key={i} className="word-mask" aria-hidden="true">
          <motion.span className="inline-block" variants={{ hidden: { y: "110%" }, show: { y: "0%", transition: { duration: 1.05, ease: EASE } } }}>
            {w}
          </motion.span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </MotionTag>
  );
}

/** Moves its child up or down as the section passes through the screen (positive = slower than the page). */
export function Parallax({ children, amount = 60, className = "" }: { children: ReactNode; amount?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [amount, -amount]);
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/** A plain fade-and-rise for supporting copy. */
export function Rise({ children, className = "", delay = 0, y = 24 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={{ duration: 0.9, ease: EASE, delay }}>
      {children}
    </motion.div>
  );
}
