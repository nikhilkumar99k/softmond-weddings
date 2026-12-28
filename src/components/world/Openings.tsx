"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { mainEventOf, names } from "@/lib/format";
import { useGuest, useTheme, useWedding } from "../WeddingContext";
import { T } from "../Lang";
import Ambient, { petalStamp } from "./Ambient";
import RoadScene from "./RoadScene";
import { beepHorn, ringBell } from "./sounds";
import Sprite from "./Sprite";
import TempleScene from "./TempleScene";

/** Eight ways in. Each lies over the page and leaves it bare; the button is the way through for keyboards and screen readers. */
type P = { opening: boolean; onOpen: () => void; reduce: boolean };
const EASE = [0.6, 0, 0.2, 1] as const;

function Couple({ className = "" }: { className?: string }) {
  const [a, b] = names(useWedding());
  return (
    <p className={`font-script leading-[1.15] ${className}`}>
      <T en={`${a.en} & ${b.en}`} hi={`${a.hi} & ${b.hi}`} />
    </p>
  );
}

function Dear({ className = "" }: { className?: string }) {
  const guest = useGuest();
  return (
    <p className={`text-balance font-serif text-lg italic leading-snug ${className}`}>
      {guest ? <T en={`Dear ${guest}, you are invited to the wedding of`} hi={`प्रिय ${guest}, आप सादर आमंत्रित हैं`} /> : <T en="You are invited to the wedding of" hi="आप सादर आमंत्रित हैं" />}
    </p>
  );
}

function Go({ p, en, hi, className = "", style }: { p: P; en: string; hi: string; className?: string; style?: CSSProperties }) {
  return (
    <button type="button" data-open onClick={p.onOpen} disabled={p.opening} className={`scene-btn pointer-events-auto ${className}`} style={style}>
      <T en={en} hi={hi} />
    </button>
  );
}

/** words that leave as soon as the guest taps */
const Words = ({ p, className, children }: { p: P; className: string; children: ReactNode }) => (
  <motion.div className={`pointer-events-none absolute inset-x-0 z-20 flex flex-col items-center px-6 text-center ${className}`} initial={false} animate={{ opacity: p.opening ? 0 : 1 }} transition={{ duration: 0.45 }}>
    {children}
  </motion.div>
);

/** the whole screen is a button too, for a tap anywhere */
const TapLayer = ({ p }: { p: P }) => <div aria-hidden="true" onClick={p.onOpen} className="absolute inset-0 z-10 cursor-pointer" />;

/* ---- Royal Rajasthan: through the palace gate ---- */
function Rajasthan(p: P) {
  const go = p.opening && !p.reduce;
  return (
    <motion.div className="absolute inset-0 bg-[linear-gradient(180deg,#8d2a35,#d9785d_34%,#f3c08f_60%,#d8a273_61%,#a4663f)]" initial={false} animate={{ opacity: p.opening ? 0 : 1 }} transition={{ duration: 0.8, delay: p.opening ? (p.reduce ? 0 : 2.3) : 0 }}>
      <TapLayer p={p} />
      <motion.div className="absolute inset-0" style={{ transformOrigin: "50% 66%", willChange: "transform" }} initial={false} animate={{ scale: go ? 6.5 : 1 }} transition={{ duration: 2.7, ease: [0.7, 0, 0.6, 1], delay: go ? 0.35 : 0 }}>
        <div className="absolute inset-x-0 bottom-[13%] flex justify-center">
          <Sprite name="raj-gate" priority className="h-[min(56svh,104vw)] w-auto max-w-none drop-shadow-[0_20px_30px_rgba(70,20,10,.45)]" />
        </div>
      </motion.div>
      {([-1, 1] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden="true"
          className={`absolute bottom-[9%] w-[min(38vw,17rem,44svh)] ${side < 0 ? "left-[-3%] sm:left-[10%]" : "right-[-3%] sm:right-[10%]"}`}
          initial={p.reduce ? false : { x: `${side * 120}%` }}
          animate={{ x: go ? `${side * 160}%` : "0%" }}
          transition={{ duration: go ? 1.7 : 2.2, ease: go ? "easeIn" : "easeOut" }}
        >
          <div className="world-walk" style={{ animationDelay: side < 0 ? "0s" : "-.45s" }}>
            <Sprite name="raj-elephant" priority className={`h-auto w-full drop-shadow-[0_12px_12px_rgba(60,20,10,.4)] ${side > 0 ? "-scale-x-100" : ""}`} />
          </div>
        </motion.div>
      ))}
      <Words p={p} className="top-[min(4.5rem,9svh)] text-[#FFF1D6] sm:top-[9svh]">
        <p className="font-deva text-xl [@media(max-height:620px)]:hidden">खम्मा घणी</p>
        <Dear className="mt-1 max-w-xs" />
        <Couple className="mt-1 text-[clamp(1.9rem,9vw,3.6rem)] drop-shadow-[0_3px_10px_rgba(80,10,20,.7)]" />
      </Words>
      <Words p={p} className="bottom-[2.5svh]">
        <Go p={p} en="Open the palace gate" hi="महल का द्वार खोलें" className="scene-btn-light" />
      </Words>
    </motion.div>
  );
}

/* ---- The Ruby Hour: the clock runs to the wedding hour ---- */
function Ruby(p: P) {
  const w = useWedding();
  const [h, m] = (mainEventOf(w).start || "12:00").split(":").map(Number);
  const turn = (deg: number, from: number) => ({ initial: false as const, animate: { rotate: p.opening ? deg : from }, transition: { duration: p.reduce || !p.opening ? 0 : 1.9, ease: EASE } });
  return (
    <div className="absolute inset-0 overflow-hidden">
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden="true"
          className={`scene-velvet absolute inset-y-0 w-[50.5%] brightness-[.72] ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
          style={{ backgroundImage: "url(/scene/velvet-ruby.webp)" }}
          initial={false}
          animate={p.reduce ? { opacity: p.opening ? 0 : 1 } : p.opening ? { scaleX: 0.08, opacity: [1, 1, 0] } : { scaleX: 1, opacity: 1 }}
          transition={{ scaleX: { duration: 2, ease: EASE, delay: 2.2 }, opacity: p.reduce ? { duration: 0.5 } : { duration: 2.3, times: [0, 0.8, 1], delay: 2.2 } }}
        />
      ))}
      <TapLayer p={p} />
      {(["left-[5%] h-[24svh]", "right-[5%] h-[24svh]", "left-[24%] h-[14svh] max-sm:hidden", "right-[24%] h-[14svh] max-sm:hidden"] as const).map((c, i) => (
        <motion.div key={c} aria-hidden="true" className={`absolute -top-2 ${c}`} initial={false} animate={{ y: p.opening ? "-115%" : 0 }} transition={{ duration: 1.2, delay: p.opening ? 2 : 0, ease: "easeIn" }}>
          <div className="world-sway h-full" style={{ animationDelay: `${-i * 0.8}s` }}>
            <Sprite name="ruby-crystal" priority className="h-full w-auto" />
          </div>
        </motion.div>
      ))}
      <motion.div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-5 pt-10 text-center text-[#FBE3D8]" initial={false} animate={{ opacity: p.opening ? 0 : 1, scale: p.opening && !p.reduce ? 1.25 : 1 }} transition={{ duration: 0.6, delay: p.opening && !p.reduce ? 2.05 : 0 }}>
        <svg viewBox="-110 -110 220 220" className="ruby-clock h-auto w-[min(62vw,38svh,19rem)]" aria-hidden="true">
          <defs>
            <linearGradient id="ruby-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#FCE0D2" /><stop offset=".45" stopColor="#D99C86" /><stop offset=".7" stopColor="#A9624F" /><stop offset="1" stopColor="#F3C5B1" />
            </linearGradient>
            <radialGradient id="ruby-face"><stop offset="0" stopColor="#5A0A1C" /><stop offset="1" stopColor="#1C0208" /></radialGradient>
          </defs>
          <circle r="104" fill="url(#ruby-gold)" /><circle r="97" fill="#2A050D" /><circle r="95" fill="url(#ruby-face)" stroke="url(#ruby-gold)" strokeWidth="1" />
          {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M0 -90V-87" : "M0 -90V-83"} stroke="#EFC0AC" strokeWidth={i % 5 ? 0.7 : 1.8} transform={`rotate(${i * 6})`} />)}
          {["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"].map((n, i) => (
            <text key={n} x={Math.sin((i * Math.PI) / 6) * 70} y={-Math.cos((i * Math.PI) / 6) * 70} fill="#F6D3C3" fontSize="15" textAnchor="middle" dominantBaseline="central" fontFamily="var(--font-serif)">{n}</text>
          ))}
          {/* the box around a hand's own shape would move its turning point, so each hand turns inside a full-size group */}
          <motion.g {...turn(360 + ((h % 12) + m / 60) * 30, 300)}><circle r="104" fill="none" /><path d="M-3 12L-2.200 -44L0 -54L2.200 -44L3 12Z" fill="url(#ruby-gold)" /></motion.g>
          <motion.g {...turn(360 * 4 + m * 6, 60)}><circle r="104" fill="none" /><path d="M-2 16L-1.300 -68L0 -80L1.300 -68L2 16Z" fill="url(#ruby-gold)" /></motion.g>
          <circle r="5.500" fill="url(#ruby-gold)" /><circle r="2" fill="#5A0A1C" />
        </svg>
        <Dear className="mt-5" />
        <Couple className="mt-1 text-[clamp(1.9rem,9vw,3.6rem)] drop-shadow-[0_3px_10px_rgba(0,0,0,.6)]" />
        <Go p={p} en="Open at the ruby hour" hi="शुभ घड़ी खोलें" className="world-btn-rosegold mt-5" />
      </motion.div>
    </div>
  );
}

/* ---- Sacred Mandir: ring the bell, and it is dawn ---- */
function Temple(p: P) {
  const ring = { ...p, onOpen: () => { ringBell(); p.onOpen(); } };
  return (
    <motion.div className="absolute inset-0" initial={false} animate={{ opacity: p.opening ? 0 : 1 }} transition={{ duration: 1, delay: p.opening && !p.reduce ? 3.1 : 0 }}>
      <TempleScene lit={p.opening} className="absolute inset-0" />
      <TapLayer p={ring} />
      {p.opening && !p.reduce && [0, 0.35, 0.7, 1.05].map((d) => <span key={d} aria-hidden="true" className="temple-ring" style={{ animationDelay: `${d}s` }} />)}
      <motion.div aria-hidden="true" className="temple-bell" initial={false} animate={p.opening && !p.reduce ? { rotate: [0, 24, -20, 15, -10, 6, -3, 0] } : { rotate: 0 }} transition={{ duration: 3, ease: "easeInOut" }}>
        <Sprite name="mandir-bell" priority className="h-full w-auto" />
      </motion.div>
      <Words p={p} className="bottom-[max(1.5rem,5svh)] text-[#FCEBC8]">
        <Dear />
        <Couple className="mt-1 text-[clamp(1.9rem,8.5vw,3.4rem)] drop-shadow-[0_3px_10px_rgba(0,0,0,.6)]" />
        <Go p={ring} en="Ring the bell" hi="घंटी बजाएँ" className="scene-btn-light mt-4" />
      </Words>
    </motion.div>
  );
}

/* ---- Enchanted Forest: the guest's finger carries the light ---- */
function Forest(p: P) {
  const dark = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const box = dark.current?.getBoundingClientRect();
    if (!box || p.opening) return;
    const k = dark.current!.offsetWidth / box.width || 1; // on demos the opening is drawn a little smaller (Envelope: FitAboveBar)
    dark.current!.style.setProperty("--x", `${(e.clientX - box.left) * k}px`);
    dark.current!.style.setProperty("--y", `${(e.clientY - box.top) * k}px`);
  };
  return (
    <motion.div className="absolute inset-0 touch-none overflow-hidden" onPointerMove={move} onPointerDown={move} initial={false} animate={{ opacity: p.opening ? 0 : 1 }} transition={{ duration: 0.9, delay: p.opening && !p.reduce ? 1.7 : 0 }}>
      <div ref={dark} aria-hidden="true" className="forest-dark absolute inset-0" data-lit={p.opening || undefined} />
      <Ambient kind="fireflies" className="absolute inset-0" density={1.6} />
      <motion.div aria-hidden="true" className="absolute -left-3 -top-3 w-[min(72vw,34rem)]" initial={false} animate={{ x: p.opening ? "-60%" : 0, y: p.opening ? "-60%" : 0 }} transition={{ duration: 2, ease: EASE }}>
        <Sprite name="forest-vine" priority className="h-auto w-full brightness-[.6]" />
      </motion.div>
      <motion.div aria-hidden="true" className="absolute -right-4 top-10 w-[min(46vw,20rem)]" initial={false} animate={{ x: p.opening ? "70%" : 0, y: p.opening ? "-20%" : 0 }} transition={{ duration: 2, ease: EASE, delay: 0.15 }}>
        <Sprite name="forest-branch" priority className="h-auto w-full brightness-90" />
        <span className="scene-lamp" style={{ left: "26%", top: "57%", width: "95%" }} />
      </motion.div>
      <Words p={p} className="bottom-[max(2rem,8svh)] text-[#F5EFD2] [text-shadow:0_2px_12px_#040c06]">
        <Dear />
        <Couple className="mt-1 text-[clamp(2.1rem,9.5vw,4rem)]" />
        <p className="mb-5 mt-3 max-w-[17rem] text-balance font-serif text-lg leading-snug">
          <T en="Move your finger to carry a light into the trees" hi="उँगली घुमाकर पेड़ों में रोशनी ले जाइए" />
        </p>
        <Go p={p} en="Light every lantern" hi="सारे दीप जलाएँ" className="scene-btn-light" />
      </Words>
    </motion.div>
  );
}

/* ---- Ivory Palace: the chandelier lights, the sheers draw back ---- */
function Ivory(p: P) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden="true"
          className={`absolute inset-y-0 w-[51%] ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
          initial={false}
          animate={p.reduce ? { opacity: p.opening ? 0 : 1 } : p.opening ? { scaleX: 0.1, opacity: [1, 1, 0] } : { scaleX: 1, opacity: 1 }}
          transition={{ scaleX: { duration: 2, ease: EASE, delay: 1.15 }, opacity: p.reduce ? { duration: 0.5 } : { duration: 2.4, times: [0, 0.8, 1], delay: 1.15 } }}
        >
          <div className={`ivory-drape h-full w-full ${side === "left" ? "" : "-scale-x-100"}`} />
        </motion.div>
      ))}
      <TapLayer p={p} />
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-center" initial={p.reduce ? false : { y: "-70%" }} animate={{ y: p.opening ? ["0%", "0%", "-110%"] : "0%" }} transition={p.opening ? { duration: 2.6, times: [0, 0.45, 1], ease: "easeInOut" } : { duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}>
        <div className="ivory-light relative" data-lit={p.opening || undefined}>
          <Sprite name="ivory-chandelier" priority className="h-[min(27svh,15rem)] w-auto" />
        </div>
      </motion.div>
      <motion.div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center world-tight px-3 pt-[20svh] text-center text-[#5B4526]" initial={false} animate={{ opacity: p.opening ? 0 : 1, scale: p.opening && !p.reduce ? 1.35 : 1 }} transition={{ duration: 0.9, delay: p.opening && !p.reduce ? 0.75 : 0 }}>
        <div className="relative w-[min(96vw,33rem,86svh)]">
          <Sprite name="ivory-arch" priority className="h-auto w-full" />
          <div className="absolute inset-x-[15%] bottom-[10%] top-[24%] flex flex-col items-center justify-center">
            <Dear className="!text-[clamp(.95rem,4.2vw,1.25rem)]" />
            <Couple className="mt-1.5 text-[clamp(1.45rem,6.9vw,2.7rem)]" />
          </div>
        </div>
        <Go p={p} en="Open the curtains" hi="पर्दा खोलें" className="world-btn-gold mt-6 [@media(max-height:520px)]:mt-1" />
      </motion.div>
    </div>
  );
}

/* ---- Midnight Royal: an eclipse; the gold ring opens onto the palace ---- */
function Midnight(p: P) {
  return (
    <motion.div className="midnight-sky absolute inset-0 overflow-hidden" data-open={p.opening || undefined} initial={false} animate={{ opacity: p.opening && p.reduce ? 0 : 1 }} transition={{ duration: 0.6 }}>
      <div aria-hidden="true" className="midnight-dark absolute inset-0" />
      <Ambient kind="stars" className="absolute inset-0" density={1.8} />
      <TapLayer p={p} />
      <div aria-hidden="true" className="midnight-ring" />
      {/* the dark moon, with the names on it, slips away inside the ring */}
      <div className="midnight-port">
        <motion.div className="midnight-moon" initial={false} animate={{ x: p.opening ? "104%" : "0%", y: p.opening ? "-14%" : "0%" }} transition={{ duration: 1.5, ease: [0.6, 0, 0.35, 1] }}>
          <Dear className="max-w-[80%] !text-[clamp(.95rem,4vw,1.2rem)] text-[#E9D9B0]" />
          <p className="world-gold mt-2 font-script text-[clamp(1.5rem,7.2vw,2.5rem)] leading-tight">
            <Stacked />
          </p>
        </motion.div>
      </div>
      <Words p={p} className="bottom-[max(2rem,9svh)] text-[#E9D9B0]">
        <p className="mb-4 font-serif text-lg italic [@media(max-height:520px)]:hidden"><T en="Wait for the moon, or" hi="चाँद की प्रतीक्षा करें, या" /></p>
        <Go p={p} en="Open the night" hi="रात को खोलें" className="world-btn-gold" />
      </Words>
    </motion.div>
  );
}
function Stacked() {
  const [a, b] = names(useWedding());
  return <T en={<>{a.en}<br />& {b.en}</>} hi={<>{a.hi}<br />& {b.hi}</>} />;
}

/* ---- Cherry Blossom: a drift of petals, and the wind ---- */
function Cherry(p: P) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wind = useRef<() => void>(() => {});
  const gust = useRef<(x: number, y: number) => void>(() => {});
  useEffect(() => {
    const c = canvas.current;
    const x = c?.getContext("2d");
    if (!c || !x) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const stamps = ["#f9cbd9", "#f4b0c6", "#fde3ea", "#ee9ab6", "#f7bccd"].map((k) => petalStamp(k, 72));
    let w = 0;
    let h = 0;
    let base = 1;
    let blowing = 0;
    let id = 0;
    type Petal = { x: number; y: number; r: number; s: number; k: number; vx: number; vy: number; vr: number; at: number };
    let petals: Petal[] = [];
    const draw = () => {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, h);
      if (base > 0) {
        x.globalAlpha = base;
        x.fillStyle = "#f6c0d0";
        x.fillRect(0, 0, w, h);
        x.globalAlpha = 1;
      }
      for (const q of petals) {
        if (q.x > w + 60 || q.y < -80) continue;
        x.setTransform(dpr * Math.cos(q.r), dpr * Math.sin(q.r), -dpr * Math.sin(q.r), dpr * Math.cos(q.r), q.x * dpr, q.y * dpr);
        x.drawImage(stamps[q.k], -q.s / 2, -q.s / 2, q.s, q.s);
      }
    };
    const lay = () => {
      if (blowing || (w === c.clientWidth && h)) return;
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      const n = Math.min(1100, Math.round((w * h) / 620));
      petals = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 6.28, s: 28 + Math.random() * 34, k: Math.floor(Math.random() * 5), vx: 0, vy: 0, vr: 0, at: Math.random() }));
      draw();
    };
    lay();
    const ro = new ResizeObserver(lay);
    ro.observe(c);
    let last = 0;
    const step = (now: number) => {
      const dt = last ? Math.min(now - last, 50) / 16.7 : 1;
      last = now;
      let alive = false;
      const t = blowing ? (now - blowing) / 1000 : 0;
      if (blowing) base = Math.max(0, 1 - t * 2.2);
      for (const q of petals) {
        // the gust comes in from the left and lifts them
        if (blowing && t * 1.5 > q.at * 0.5 + (q.x / w) * 0.7) {
          q.vx += (0.5 + q.at * 0.6) * dt;
          q.vy += (Math.sin(t * 5 + q.at * 9) * 0.55 - 0.22) * dt;
          q.vr = 0.05 + q.at * 0.1;
        }
        if (!blowing) { q.vx *= 0.9; q.vy *= 0.9; q.vr *= 0.9; }
        q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt;
        if (Math.abs(q.vx) + Math.abs(q.vy) > 0.05) alive = true;
      }
      draw();
      id = blowing || alive ? requestAnimationFrame(step) : 0;
      if (!id) last = 0;
    };
    wind.current = () => { blowing = performance.now(); cancelAnimationFrame(id); id = requestAnimationFrame(step); };
    gust.current = (px, py) => {
      if (blowing) return;
      for (const q of petals) {
        const d = Math.hypot(q.x - px, q.y - py);
        if (d < 80 && d > 0) { q.vx += ((q.x - px) / d) * 2.4; q.vy += ((q.y - py) / d) * 2.4; q.vr += 0.05; }
      }
      if (!id) id = requestAnimationFrame(step);
    };
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, []);
  useEffect(() => { if (p.opening && !p.reduce) wind.current(); }, [p.opening, p.reduce]);
  return (
    <motion.div className="absolute inset-0 touch-none" onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); gust.current(e.clientX - b.left, e.clientY - b.top); }} initial={false} animate={{ opacity: p.opening && p.reduce ? 0 : 1 }} transition={{ duration: 0.6 }}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      <TapLayer p={p} />
      <Words p={p} className="inset-y-0 justify-center text-[#5E1F38]">
        <div className="cherry-clear flex flex-col items-center px-7 py-16">
          <Dear className="max-w-[17rem]" />
          <Couple className="mt-2 text-[clamp(2.2rem,10.5vw,4.2rem)]" />
          <p className="mb-5 mt-3 font-serif text-lg"><T en="Spring is under here" hi="यहाँ नीचे बसंत है" /></p>
          <Go p={p} en="Let the wind open it" hi="हवा को खोलने दें" className="world-btn-blush" />
        </div>
      </Words>
    </motion.div>
  );
}

/* ---- Road to Forever: the crossing gate lifts and the car drives on ---- */
function Road(p: P) {
  const drive = { ...p, onOpen: () => { beepHorn(); p.onOpen(); } };
  return (
    <motion.div className="absolute inset-0" initial={false} animate={{ opacity: p.opening ? 0 : 1 }} transition={{ duration: 0.9, delay: p.opening && !p.reduce ? 2.8 : 0 }}>
      <RoadScene moving={p.opening && !p.reduce} className="absolute inset-0">
        <motion.svg viewBox="0 0 620 420" className="road-gate" aria-hidden="true" initial={false} animate={{ x: p.opening && !p.reduce ? "-230%" : 0 }} transition={{ duration: 2.4, ease: "easeIn", delay: 0.95 }}>
          <rect x="544" y="150" width="30" height="262" rx="4" fill="#fbf4e4" stroke="var(--r-trunk)" strokeWidth="3" />
          <path d="M544 200h30v40h-30zM544 290h30v40h-30zM544 372h30v40h-30z" fill="var(--r-terra)" />
          <motion.g style={{ transformOrigin: "559px 214px" }} initial={false} animate={{ rotate: p.opening ? 76 : 0 }} transition={{ duration: 1.1, ease: [0.5, 0, 0.3, 1.2] }}>
            <rect x="10" y="202" width="560" height="24" rx="12" fill="#fbf4e4" stroke="var(--r-trunk)" strokeWidth="3" />
            {[34, 122, 210, 298, 386, 474].map((q) => <path key={q} d={`M${q} 203.500h40l-14 21h-40z`} fill="var(--r-terra)" />)}
            <circle cx="292" cy="214" r="29" fill="var(--r-terra)" stroke="#fbf4e4" strokeWidth="5" />
            <path d="M292 229c-26 -16 -15 -32 0 -20c15 -12 26 4 0 20Z" fill="#fbf4e4" />
          </motion.g>
          <circle cx="559" cy="140" r="15" fill="var(--r-sun)" className="road-blink" />
        </motion.svg>
      </RoadScene>
      <TapLayer p={drive} />
      <Words p={p} className="top-[max(4.5rem,11svh)] text-[rgb(var(--c-ink))]">
        <Dear className="max-w-[18rem]" />
        <Couple className="mt-3 text-[clamp(2.1rem,10vw,4.4rem)] text-maroon" />
        <Go p={drive} en="Open the road" hi="रास्ता खोलें" className="world-btn-terra mt-6" />
      </Words>
    </motion.div>
  );
}

const OPENINGS = { rajasthan: Rajasthan, ruby: Ruby, temple: Temple, forest: Forest, ivory: Ivory, midnight: Midnight, cherry: Cherry, road: Road };

export default function WorldOpening({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  const world = useTheme().art.world!;
  const Opening = OPENINGS[world];
  return <Opening opening={opening} onOpen={onOpen} reduce={!!useReducedMotion()} />;
}
