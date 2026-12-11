"use client";

import { useEffect, useRef } from "react";

/**
 * A field of fine red glitter, like a sequinned cloth.
 * Two random layers are painted once on canvases; they cross-fade slowly so the glitter twinkles,
 * and a soft band of light sweeps across. Nothing is redrawn per frame, so phones stay smooth.
 */

function paint(canvas: HTMLCanvasElement, seed: number, density: number) {
  const parent = canvas.parentElement;
  if (!parent) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = parent.clientWidth;
  const h = parent.clientHeight;
  if (!w || !h) return;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);
  // small seeded random, so the two layers differ but stay the same on resize
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const n = Math.round(w * h * density);
  for (let i = 0; i < n; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.3 + rnd() * rnd() * 1.25;
    const t = rnd();
    // mostly reds, a few pink and white glints
    const color = t > 0.985 ? "255,244,240" : t > 0.85 ? "255,150,140" : t > 0.45 ? "214,38,38" : "150,16,20";
    const a = 0.35 + rnd() * 0.65;
    ctx.fillStyle = `rgba(${color},${a})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // the brightest glints get a tiny glow
    if (t > 0.993) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 4);
      g.addColorStop(0, "rgba(255,235,228,0.55)");
      g.addColorStop(1, "rgba(255,235,228,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
    }
  }
}

export default function Glitter({ className = "", density = 0.012 }: { className?: string; density?: number }) {
  const a = useRef<HTMLCanvasElement>(null);
  const b = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const draw = () => {
      // phones get a little less, for speed
      const d = window.innerWidth < 640 ? density * 0.8 : density;
      if (a.current) paint(a.current, 1234567, d);
      if (b.current) paint(b.current, 7654321, d);
    };
    draw();
    const ro = new ResizeObserver(draw);
    if (a.current?.parentElement) ro.observe(a.current.parentElement);
    return () => ro.disconnect();
  }, [density]);

  return (
    <div aria-hidden="true" className={`glitter pointer-events-none overflow-hidden ${className}`}>
      <canvas ref={a} className="glitter-a absolute inset-0" />
      <canvas ref={b} className="glitter-b absolute inset-0" />
      <div className="glitter-sweep absolute inset-0" />
    </div>
  );
}
