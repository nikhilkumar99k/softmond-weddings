"use client";

import { useEffect, useRef } from "react";
import type { World } from "./worlds";

type Kind = NonNullable<World["ambient"]>;
const PETALS: Partial<Record<Kind, string[]>> = {
  blossom: ["#f7c3d3", "#f3a9c0", "#fbdce5", "#ee92b0"],
  rose: ["#a3152c", "#7c0c20", "#c22a44"],
  marigold: ["#f39a1e", "#f7b733", "#e27a10"],
  bougainvillea: ["#c21d58", "#a01247", "#dc4a7d"],
};
const COUNT: Record<Kind, number> = { fireflies: 34, gold: 30, stars: 42, blossom: 26, rose: 16, marigold: 18, bougainvillea: 18 };

/** a petal drawn once, then stamped */
export function petalStamp(colour: string, size = 48) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const x = c.getContext("2d")!;
  const s = size / 48;
  x.scale(s, s);
  const g = x.createRadialGradient(24, 40, 2, 24, 22, 26);
  g.addColorStop(0, "rgba(255,255,255,.55)");
  g.addColorStop(0.35, colour);
  g.addColorStop(1, colour);
  x.fillStyle = g;
  x.beginPath();
  x.moveTo(24, 45);
  x.bezierCurveTo(6, 34, 5, 12, 19, 4);
  x.quadraticCurveTo(24, 10, 29, 4);
  x.bezierCurveTo(43, 12, 42, 34, 24, 45);
  x.fill();
  x.strokeStyle = "rgba(255,255,255,.28)";
  x.lineWidth = 0.8;
  x.beginPath();
  x.moveTo(24, 42);
  x.quadraticCurveTo(22, 26, 24, 13);
  x.stroke();
  return c;
}

function glowStamp(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,240,1)");
  g.addColorStop(0.12, `rgba(${rgb},.95)`);
  g.addColorStop(0.4, `rgba(${rgb},.22)`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return c;
}

/** What drifts in the air of a world: fireflies, gold dust, stars or petals. One canvas; still when motion is reduced. */
export default function Ambient({ kind, className = "fixed inset-0 z-30", density = 1 }: { kind: Kind; className?: string; density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const x = c?.getContext("2d");
    if (!c || !x || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const fit = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    const petals = PETALS[kind];
    const stamps = petals ? petals.map((p) => petalStamp(p)) : [glowStamp(kind === "fireflies" ? "236,232,120" : kind === "stars" ? "255,240,205" : "240,200,120")];
    const n = Math.round(COUNT[kind] * (w < 700 ? 0.6 : 1) * density);
    const items = Array.from({ length: n }, (_, i) => ({ x: Math.random() * w, y: Math.random() * h, z: 0.4 + Math.random() * 0.6, a: Math.random() * 6.28, s: 0.4 + Math.random() * 0.6, k: i % stamps.length }));
    let id = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(now - last, 60) / 16.7;
      last = now;
      const t = now / 1000;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, h);
      for (const p of items) {
        if (petals) {
          p.y += (0.5 + p.z * 0.8) * dt;
          p.x += (Math.sin(t * p.s + p.a) * 0.7 + 0.25) * dt;
          if (p.y > h + 30) { p.y = -30; p.x = Math.random() * w; }
          const size = 9 + p.z * 13;
          x.save();
          x.globalAlpha = 0.35 + p.z * 0.5;
          x.translate(p.x, p.y);
          x.rotate(t * p.s * 0.8 + p.a);
          x.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * p.s + p.a)));
          x.drawImage(stamps[p.k], -size / 2, -size / 2, size, size);
          x.restore();
        } else {
          if (kind === "fireflies") {
            p.a += (Math.random() - 0.5) * 0.12 * dt;
            p.x += Math.cos(p.a) * 0.45 * dt;
            p.y += Math.sin(p.a) * 0.35 * dt;
          } else if (kind === "gold") {
            p.y -= 0.22 * p.z * dt;
            p.x += Math.sin(t * p.s + p.a) * 0.15 * dt;
          }
          if (p.x < -20) p.x = w + 20;
          if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20;
          if (p.y > h + 20) p.y = -20;
          const beat = Math.max(0, Math.sin(t * (kind === "stars" ? 1.1 : 0.9) * p.s * 2 + p.a * 3));
          const size = (kind === "fireflies" ? 26 : kind === "stars" ? 13 : 12) * p.z;
          x.globalAlpha = (kind === "fireflies" ? 0.9 : 0.6) * beat * beat;
          x.drawImage(stamps[0], p.x - size / 2, p.y - size / 2, size, size);
        }
      }
      id = requestAnimationFrame(frame);
    };
    const wake = () => {
      cancelAnimationFrame(id);
      if (!document.hidden) {
        last = performance.now();
        id = requestAnimationFrame(frame);
      }
    };
    wake();
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
    };
  }, [kind, density]);
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none h-full w-full ${className}`} />;
}
