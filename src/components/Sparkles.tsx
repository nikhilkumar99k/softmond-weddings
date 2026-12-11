"use client";

import { useEffect, useState, type CSSProperties } from "react";

/**
 * Gold & white glints that twinkle in place (CSS only: opacity + transform, so it stays smooth on phones).
 * Positions are made on the client after the first paint, so server and browser HTML always match.
 * With "reduce motion" switched on, nothing is drawn.
 */

type Glint = { left: number; top: number; size: number; delay: number; dur: number; tone: "gold" | "white" | "rose" };
const r = (a: number, b: number) => a + Math.random() * (b - a);

/** one four-pointed star with a soft glow */
export function Star({ tone = "gold", className, style }: { tone?: Glint["tone"]; className?: string; style?: CSSProperties }) {
  const fill = tone === "white" ? "#FFF8EE" : tone === "rose" ? "#FFD3DA" : "#F1D79A";
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} style={style}>
      <path d="M12 0 C12.9 7.6 16.4 11.1 24 12 C16.4 12.9 12.9 16.4 12 24 C11.1 16.4 7.6 12.9 0 12 C7.6 11.1 11.1 7.6 12 0 Z" fill={fill} />
      <circle cx="12" cy="12" r="2.2" fill="#FFFFFF" opacity="0.9" />
    </svg>
  );
}

export default function Sparkles({
  count = 14,
  mobileCount,
  className = "",
  area = [0, 0, 100, 100],
  tones = ["gold", "gold", "white", "rose"],
}: {
  count?: number;
  /** fewer on phones (default: about 60%) */
  mobileCount?: number;
  className?: string;
  /** where the glints may appear, in % of the box: [left, top, width, height] */
  area?: [number, number, number, number];
  /** colours of the glints, used in turn */
  tones?: Glint["tone"][];
}) {
  const [glints, setGlints] = useState<Glint[]>([]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = window.innerWidth < 640 ? (mobileCount ?? Math.round(count * 0.6)) : count;
    const [x, y, w, h] = area;
    setGlints(
      Array.from({ length: n }, (_, i) => ({
        // spread evenly across the width, random in height, so they never clump
        left: x + ((i + r(0.1, 0.9)) / n) * w,
        top: y + r(0, h),
        size: r(6, 15),
        delay: -r(0, 5),
        dur: r(2.6, 5.2),
        tone: tones[i % tones.length],
      })),
    );
    // area is a literal tuple from the caller; its values are what matter
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, mobileCount, area.join(","), tones.join(",")]);

  if (!glints.length) return null;
  return (
    <div aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      {glints.map((g, i) => (
        <Star
          key={i}
          tone={g.tone}
          className="sparkle absolute"
          style={{ left: `${g.left}%`, top: `${g.top}%`, width: g.size, height: g.size, animationDelay: `${g.delay}s`, animationDuration: `${g.dur}s` }}
        />
      ))}
    </div>
  );
}
