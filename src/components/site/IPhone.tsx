"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/**
 * A true-to-life iPhone (titanium band, Dynamic Island, side buttons, status bar, Safari bar)
 * with an invitation on its screen. Everything is sized in container units, so it looks
 * the same at 120 px or 360 px wide.
 *
 * Screen = status bar (13.4%) + page (aspect 9 / 17, like our screenshots) + Safari bar.
 *
 * movement:
 *  "hero"  → rises in, floats, and leans toward the pointer (sways gently on phones)
 *  "tilt"  → leans toward the pointer while hovered
 *  "none"  → still (also whenever the visitor prefers reduced motion)
 */
type Tone = "desert" | "black" | "natural";

const BAND: Record<Tone, string> = {
  desert: "linear-gradient(135deg,#f1e3cc 0%,#c4a27c 18%,#f7ecdb 34%,#a8865f 52%,#e8d4b6 70%,#b18f69 86%,#efdfc6 100%)",
  black: "linear-gradient(135deg,#5c5c60 0%,#232326 18%,#6a6a6e 34%,#1c1c1f 52%,#4b4b4f 70%,#202023 86%,#56565a 100%)",
  natural: "linear-gradient(135deg,#ecebe8 0%,#a9a6a1 18%,#f4f3f0 34%,#8f8c87 52%,#dcdad6 70%,#9c9994 86%,#e9e8e4 100%)",
};
const BUTTON: Record<Tone, string> = {
  desert: "linear-gradient(90deg,#9c7b55,#e9d6ba 45%,#a98760)",
  black: "linear-gradient(90deg,#1f1f22,#626266 45%,#262629)",
  natural: "linear-gradient(90deg,#8d8a85,#e5e3df 45%,#96938e)",
};

export default function IPhone({
  children,
  className = "",
  tone = "desert",
  bar = "#f7f1e6",
  dark = false,
  url = "softmond.com",
  movement = "none",
  label,
}: {
  children: ReactNode;
  className?: string;
  tone?: Tone;
  /** colour behind the status bar and Safari bar — the page's paper colour */
  bar?: string;
  /** light text on a dark page */
  dark?: boolean;
  url?: string;
  movement?: "hero" | "tilt" | "none";
  label?: string;
}) {
  const reduce = useReducedMotion();
  const move = reduce ? "none" : movement;
  const body = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const sx = useSpring(rx, { stiffness: 140, damping: 18, mass: 0.7 });
  const sy = useSpring(ry, { stiffness: 140, damping: 18, mass: 0.7 });
  // the light on the glass slides as the phone turns
  const glare = useTransform(sy, [-16, 16], ["-22%", "22%"]);

  useEffect(() => {
    if (move !== "hero") return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (!fine) {
      // phones: a slow, calm sway
      const a = animate(ry, [-7, 7, -7], {
        duration: 9,
        repeat: Infinity,
        ease: "easeInOut",
      });
      const b = animate(rx, [4, -3, 4], {
        duration: 7,
        repeat: Infinity,
        ease: "easeInOut",
      });
      return () => (a.stop(), b.stop());
    }
    const onMove = (e: PointerEvent) => {
      const r = body.current?.getBoundingClientRect();
      if (!r) return;
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
      ry.set(Math.max(-16, Math.min(16, dx * 34)));
      rx.set(Math.max(-10, Math.min(10, -dy * 20)));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [move, rx, ry]);

  const tiltHandlers =
    move === "tilt"
      ? {
          onPointerMove: (e: React.PointerEvent) => {
            if (e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            ry.set(((e.clientX - r.left) / r.width - 0.5) * 22);
            rx.set(-((e.clientY - r.top) / r.height - 0.5) * 14);
          },
          onPointerLeave: () => (rx.set(0), ry.set(0)),
        }
      : {};

  const ink = dark ? "#fff" : "#111";
  const phone = (
    <motion.div
      ref={body}
      {...tiltHandlers}
      style={{ rotateX: sx, rotateY: sy, transformPerspective: 1400 }}
      className="w-full will-change-transform"
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <div className="relative" style={{ containerType: "inline-size" } as CSSProperties}>
        {/* side buttons: action, volume up & down (left) · side button & camera control (right) */}
        {[
          ["left", 37, 8],
          ["left", 54, 15],
          ["left", 73, 15],
          ["right", 58, 25],
        ].map(([side, top, h]) => (
          <span
            key={`${side}${top}`}
            aria-hidden="true"
            className={`absolute w-[1.1cqw] ${side === "left" ? "-left-[0.75cqw] rounded-l-[1cqw]" : "-right-[0.75cqw] rounded-r-[1cqw]"}`}
            style={{
              top: `${top}cqw`,
              height: `${h}cqw`,
              background: BUTTON[tone],
            }}
          />
        ))}
        <span aria-hidden="true" className="absolute -right-[0.35cqw] top-[104cqw] h-[13cqw] w-[0.7cqw] rounded-r-[0.6cqw] bg-black/50" />

        {/* titanium band → black bezel → screen */}
        <div
          className="rounded-[15.5cqw] p-[1.3cqw]"
          style={{
            background: BAND[tone],
            boxShadow: "inset 0 0.4cqw 0.5cqw rgba(255,255,255,.55), inset 0 -0.4cqw 0.6cqw rgba(0,0,0,.28), 0 4cqw 9cqw -3cqw rgba(60,22,12,.5), 0 14cqw 26cqw -10cqw rgba(60,22,12,.45)",
          }}
        >
          <div className="rounded-[14.2cqw] bg-[#050505] p-[2.6cqw] shadow-[inset_0_0_0_0.35cqw_#1b1b1b]">
            <div
              className="relative flex aspect-[402/874] flex-col overflow-hidden rounded-[11.6cqw]"
              style={
                {
                  containerType: "inline-size",
                  background: bar,
                } as CSSProperties
              }
            >
              {/* status bar */}
              <div className="relative z-20 flex h-[13.4cqw] shrink-0 items-center justify-between px-[8.5cqw] pt-[1.2cqw] font-sans" style={{ color: ink }} aria-hidden="true">
                <span className="w-[16cqw] text-center text-[4.1cqw] font-semibold tracking-[-0.02em]">9:41</span>
                <span className="flex items-center gap-[1.2cqw]">
                  <svg viewBox="0 0 18 12" className="h-[2.9cqw]" fill="currentColor">
                    <rect x="0" y="8" width="3.2" height="4" rx=".8" />
                    <rect x="4.8" y="5.5" width="3.2" height="6.5" rx=".8" />
                    <rect x="9.6" y="3" width="3.2" height="9" rx=".8" />
                    <rect x="14.4" y="0" width="3.2" height="12" rx=".8" />
                  </svg>
                  <svg viewBox="0 0 16 12" className="h-[2.9cqw]" fill="currentColor">
                    <path d="M8 2.3c2.4 0 4.6.9 6.3 2.5l1.2-1.3A10.9 10.9 0 0 0 8 .5 10.9 10.9 0 0 0 .5 3.5l1.2 1.3A9 9 0 0 1 8 2.3Zm0 3.6c1.4 0 2.7.5 3.7 1.4l1.2-1.3A7.1 7.1 0 0 0 8 4.1a7.1 7.1 0 0 0-4.9 1.9l1.2 1.3c1-.9 2.3-1.4 3.7-1.4Zm0 3.5c-.5 0-1 .2-1.3.5L8 11.5l1.3-1.6c-.3-.3-.8-.5-1.3-.5Z" />
                  </svg>
                  <svg viewBox="0 0 27 13" className="h-[3.1cqw]" fill="none">
                    <rect x=".5" y=".5" width="23" height="12" rx="3.6" stroke="currentColor" opacity=".4" />
                    <rect x="2" y="2" width="20" height="9" rx="2.2" fill="currentColor" />
                    <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" opacity=".45" />
                  </svg>
                </span>
              </div>
              {/* Dynamic Island */}
              <span aria-hidden="true" className="absolute left-1/2 top-[2.7cqw] z-30 flex h-[9.2cqw] w-[30.5cqw] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-[2.6cqw]">
                <span className="h-[3cqw] w-[3cqw] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3b4a66_0%,#141a26_45%,#050608_75%)] shadow-[0_0_0_0.4cqw_#0b0b0d]" />
              </span>

              {/* the page */}
              <div className="relative min-h-0 flex-1 overflow-hidden bg-white">{children}</div>

              {/* Safari's bar, with the address */}
              <div className="relative z-20 flex h-[15.1cqw] shrink-0 justify-center pt-[1.3cqw] font-sans" style={{ background: bar }} aria-hidden="true">
                <div
                  className={`flex h-[9.4cqw] w-[86%] items-center gap-[2cqw] rounded-full px-[3.6cqw] shadow-[0_0.6cqw_2cqw_rgba(0,0,0,.12)] ${dark ? "bg-white/15 text-white" : "bg-white/90 text-[#111]"}`}
                >
                  <svg viewBox="0 0 12 14" className="h-[2.8cqw] shrink-0 opacity-60" fill="currentColor">
                    <path d="M2 6V4.5a4 4 0 1 1 8 0V6h.5A1.5 1.5 0 0 1 12 7.5v5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 0 12.5v-5A1.5 1.5 0 0 1 1.5 6H2Zm1.6 0h4.8V4.5a2.4 2.4 0 1 0-4.8 0V6Z" />
                  </svg>
                  <span className="min-w-0 flex-1 truncate text-center text-[3.5cqw] font-medium tracking-[-0.01em]">{url}</span>
                  <svg viewBox="0 0 14 14" className="h-[3cqw] shrink-0 opacity-60" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                    <path d="M12 7a5 5 0 1 1-1.6-3.7" />
                    <path d="M11 1v3H8" />
                  </svg>
                </div>
                <span className={`absolute bottom-[1.3cqw] left-1/2 h-[1.25cqw] w-[34cqw] -translate-x-1/2 rounded-full ${dark ? "bg-white/80" : "bg-black/80"}`} />
              </div>

              {/* light on the glass */}
              <motion.span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-1/2 inset-y-0 z-40"
                style={{
                  x: glare,
                  background: "linear-gradient(115deg,transparent 30%,rgba(255,255,255,.22) 42%,rgba(255,255,255,.05) 50%,transparent 58%)",
                }}
              />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 rounded-[inherit] shadow-[inset_0_0_0_0.3cqw_rgba(255,255,255,.06)]" />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (move !== "hero") return <div className={className}>{phone}</div>;
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 60, rotateX: 22, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 60, damping: 16, mass: 1 }}
      style={{ transformPerspective: 1400 }}
    >
      <motion.div animate={{ y: [0, -14, 0] }} transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}>
        {phone}
      </motion.div>
      {/* its shadow on the ground breathes with the float */}
      <motion.span
        aria-hidden="true"
        className="absolute -bottom-[6%] left-[18%] right-[18%] -z-10 h-[5%] rounded-[50%] bg-[#3c160c]/30 blur-xl"
        animate={{ scaleX: [1, 0.82, 1], opacity: [0.55, 0.32, 0.55] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
}
