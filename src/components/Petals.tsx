"use client";

import { useEffect, useState } from "react";

/**
 * Falling flowers — the five painted single flowers drift down the whole page.
 * Each flower combines three independent motions so no two look alike:
 *   fall (outer) → sway side to side (middle) → tumble in 3D (inner).
 * Three depth layers: far (small, soft, slow), mid, near (larger, quicker, few).
 */
const FLOWERS = [
  { src: "/art/single_falling_rose_petal.webp", weight: 6 },
  { src: "/art/single_pink_rose_drop_asset.webp", weight: 2 },
  { src: "/art/single_marigold_flower_drop_asset.webp", weight: 2 },
  { src: "/art/single_mogra_jasmine_drop_asset.webp", weight: 2 },
  { src: "/art/single_ivory_rose_bud_drop_asset.webp", weight: 1 },
];
/** the theme's flowers (ThemeRoot's data-flowers), or the default set */
function pool() {
  const root = typeof document !== "undefined" ? document.querySelector<HTMLElement>("[data-flowers]") : null;
  const own = root?.dataset.flowers;
  const petal = `/art/${root?.dataset.petal ?? "single_falling_rose_petal"}.webp`;
  const list = own ? [{ src: petal, weight: 6 }, ...own.split(",").map((n) => ({ src: `/art/${n}.webp`, weight: 2 }))] : FLOWERS;
  return list.flatMap((f) => Array<string>(f.weight).fill(f.src));
}

const LAYERS = [
  { share: 0.45, size: [11, 15], fall: [24, 32], sway: [14, 26], opacity: 0.55, blur: 0.6 },
  { share: 0.4, size: [16, 22], fall: [17, 23], sway: [22, 40], opacity: 0.85, blur: 0 },
  { share: 0.15, size: [24, 32], fall: [12, 16], sway: [30, 55], opacity: 0.95, blur: 0 },
];

type Petal = {
  src: string;
  left: number;
  size: number;
  fall: number;
  delay: number;
  sway: number;
  swayDur: number;
  tumble: number;
  rx: number;
  ry: number;
  opacity: number;
  blur: number;
};

const r = (a: number, b: number) => a + Math.random() * (b - a);

export default function Petals({ count = 22 }: { count?: number }) {
  const [petals, setPetals] = useState<Petal[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = window.innerWidth < 640 ? Math.round(count * 0.55) : count;
    const POOL = pool();
    const list: Petal[] = [];
    let i = 0;
    for (const L of LAYERS) {
      const k = Math.max(1, Math.round(n * L.share));
      for (let j = 0; j < k; j++, i++) {
        const fall = r(L.fall[0], L.fall[1]);
        list.push({
          src: POOL[Math.floor(Math.random() * POOL.length)],
          // stratified across the width so flowers never clump together
          left: ((j + r(0.15, 0.85)) / k) * 100,
          size: r(L.size[0], L.size[1]),
          fall,
          delay: -r(0, fall), // already mid-air on first paint
          sway: r(L.sway[0], L.sway[1]),
          swayDur: r(3.5, 6),
          tumble: r(5, 11),
          rx: r(0.2, 1),
          ry: r(0.2, 1),
          opacity: L.opacity,
          blur: L.blur,
        });
      }
    }
    setPetals(list);
  }, [count]);

  return (
    <div aria-hidden="true" className="deco pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {petals.map((p, i) => (
        <span
          key={i}
          className="petal-fall absolute top-0"
          style={{ left: `${p.left}%`, animationDuration: `${p.fall}s`, animationDelay: `${p.delay}s` }}
        >
          <span className="petal-sway block" style={{ "--sway": `${p.sway}px`, animationDuration: `${p.swayDur}s`, opacity: p.opacity } as React.CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element -- tiny decorative sprites, already optimised */}
            <img
              src={p.src}
              alt=""
              draggable={false}
              className="petal-tumble block h-auto"
              style={
                {
                  width: p.size,
                  filter: p.blur ? `blur(${p.blur}px)` : undefined,
                  animationDuration: `${p.tumble}s`,
                  "--rx": p.rx,
                  "--ry": p.ry,
                } as React.CSSProperties
              }
            />
          </span>
        </span>
      ))}
    </div>
  );
}
