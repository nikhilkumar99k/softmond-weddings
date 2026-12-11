"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * Flower showers & bursts made of the couple's real painted flowers.
 *   celebrate({ mode: "shower" })                 → flowers rain over the whole screen
 *   celebrate({ mode: "burst", x, y })            → a small bloom of flowers from a point (e.g. a tapped button)
 */
export type CelebrateDetail = { mode: "shower" | "burst"; x?: number; y?: number; count?: number };

export function celebrate(detail: CelebrateDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<CelebrateDetail>("celebrate", { detail }));
}

/** Burst from the centre of the element that was clicked. */
export function celebrateFrom(el: Element | null, count = 14) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  celebrate({ mode: "burst", x: r.left + r.width / 2, y: r.top + r.height / 2, count });
}

const DEFAULT_SPRITES = [
  "/art/single_falling_rose_petal.webp",
  "/art/single_falling_rose_petal.webp",
  "/art/single_pink_rose_drop_asset.webp",
  "/art/single_marigold_flower_drop_asset.webp",
  "/art/single_mogra_jasmine_drop_asset.webp",
  "/art/single_ivory_rose_bud_drop_asset.webp",
];

/** the theme's flowers (ThemeRoot's data-flowers) — e.g. no marigold for Nikah designs */
function sprites() {
  const root = document.querySelector<HTMLElement>("[data-flowers]");
  const own = root?.dataset.flowers;
  const petal = `/art/${root?.dataset.petal ?? "single_falling_rose_petal"}.webp`;
  return own ? [petal, petal, ...own.split(",").map((n) => `/art/${n}.webp`)] : DEFAULT_SPRITES;
}

type Particle = {
  id: number;
  src: string;
  size: number;
  x: number[];
  y: number[];
  rotate: number[];
  duration: number;
  delay: number;
  times?: number[];
};

const r = (a: number, b: number) => a + Math.random() * (b - a);
let uid = 0;

export default function Celebration() {
  const [particles, setParticles] = useState<Particle[]>([]);
  const reduce = useReducedMotion();
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const on = (e: Event) => {
      if (reduce) return;
      const SPRITES = sprites();
      const d = (e as CustomEvent<CelebrateDetail>).detail;
      const W = window.innerWidth;
      const H = window.innerHeight;
      const small = W < 640;
      const batch: Particle[] = [];

      if (d.mode === "shower") {
        const n = d.count ?? (small ? 34 : 60);
        for (let i = 0; i < n; i++) {
          const x0 = ((i + Math.random()) / n) * W; // evenly spread across the width
          const drift = r(-90, 90);
          batch.push({
            id: ++uid,
            src: SPRITES[Math.floor(Math.random() * SPRITES.length)],
            size: r(small ? 16 : 18, small ? 30 : 38),
            x: [x0, x0 + drift * 0.5, x0 + drift],
            y: [-60, H * 0.5, H + 60],
            rotate: [r(-40, 40), r(120, 300) * (Math.random() < 0.5 ? -1 : 1)],
            duration: r(2.6, 4.2),
            delay: r(0, 1.1),
          });
        }
      } else {
        const n = d.count ?? 14;
        const x0 = d.x ?? W / 2;
        const y0 = d.y ?? H / 2;
        for (let i = 0; i < n; i++) {
          const angle = (i / n) * Math.PI * 2 + r(-0.3, 0.3);
          const dist = r(60, 140);
          const dx = Math.cos(angle) * dist;
          const up = Math.sin(angle) * dist - r(40, 90);
          batch.push({
            id: ++uid,
            src: SPRITES[Math.floor(Math.random() * SPRITES.length)],
            size: r(14, 24),
            x: [x0, x0 + dx, x0 + dx * 1.25],
            y: [y0, y0 + up, y0 + up + r(140, 240)],
            rotate: [0, r(-260, 260)],
            duration: r(1.3, 1.9),
            delay: r(0, 0.08),
            times: [0, 0.35, 1],
          });
        }
      }

      setParticles((p) => [...p, ...batch]);
      const longest = Math.max(...batch.map((b) => b.duration + b.delay)) * 1000 + 200;
      const ids = new Set(batch.map((b) => b.id));
      timers.current.push(window.setTimeout(() => setParticles((p) => p.filter((x) => !ids.has(x.id))), longest));
    };
    window.addEventListener("celebrate", on);
    const pending = timers.current;
    return () => {
      window.removeEventListener("celebrate", on);
      pending.forEach(clearTimeout);
    };
  }, [reduce]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[110] overflow-hidden">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.img
            key={p.id}
            src={p.src}
            alt=""
            draggable={false}
            className="absolute left-0 top-0 h-auto"
            style={{ width: p.size, marginLeft: -p.size / 2, marginTop: -p.size / 2 }}
            initial={{ x: p.x[0], y: p.y[0], rotate: p.rotate[0], opacity: 0, scale: 0.6 }}
            animate={{ x: p.x, y: p.y, rotate: p.rotate, opacity: [0, 1, 1, 0], scale: 1 }}
            transition={{ duration: p.duration, delay: p.delay, ease: "easeOut", times: p.times }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
