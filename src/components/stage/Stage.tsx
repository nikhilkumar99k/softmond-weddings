"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import Sparkles from "../Sparkles";

/**
 * Crimson Stage: a theatre stage in rich red — satin drapes tied back at the sides,
 * one soft spotlight from above with dust glinting in its beam, and a pool of light on the floor.
 * Used behind the opening curtains and as the first section of the page, so the two match.
 */

/** one tied-back satin drape (the left one; mirror it for the right) */
export function Drape({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true" className={`${className} ${flip ? "-scale-x-100" : ""}`}>
      <defs>
        <linearGradient id="drape-folds" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1A0202" />
          <stop offset="0.14" stopColor="#5E0B0B" />
          <stop offset="0.26" stopColor="#8E1414" />
          <stop offset="0.36" stopColor="#4A0707" />
          <stop offset="0.5" stopColor="#7A1010" />
          <stop offset="0.62" stopColor="#A31A18" />
          <stop offset="0.74" stopColor="#560909" />
          <stop offset="0.88" stopColor="#7E1212" />
          <stop offset="1" stopColor="#2B0404" />
        </linearGradient>
        <linearGradient id="drape-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.25" />
          <stop offset="0.4" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      {/* full at the top, gathered at the tie-back, falling to the floor */}
      <path d="M0,0 H100 C92,70 60,150 42,192 C40,199 43,206 48,216 C68,258 88,330 96,400 H0 Z" fill="url(#drape-folds)" />
      <path d="M0,0 H100 C92,70 60,150 42,192 C40,199 43,206 48,216 C68,258 88,330 96,400 H0 Z" fill="url(#drape-shade)" />
      {/* the tie-back: a slim satin band */}
      <path d="M0,199 C12,195 26,195 39,201 C28,206 12,207 0,205 Z" fill="#3A0505" opacity="0.85" />
      <path d="M0,200 C12,196.5 25,196.5 37,201.5" fill="none" stroke="#FFD9D2" strokeOpacity="0.3" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export default function Stage({ children, intro = false, className = "" }: { children: ReactNode; intro?: boolean; className?: string }) {
  return (
    <div className={`stage-bg relative isolate overflow-hidden ${className}`}>
      {/* the spotlight beam and the pool of light it makes on the floor */}
      <div aria-hidden="true" className="stage-beam pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[92%] w-[min(130vw,960px)]" />
      <div aria-hidden="true" className="stage-pool pointer-events-none absolute bottom-[4%] left-1/2 -z-10 h-[16%] w-[min(110vw,820px)] -translate-x-1/2" />
      <Sparkles count={38} mobileCount={24} tones={["white", "rose", "white", "gold"]} className="absolute inset-0 -z-10" area={[22, 6, 56, 80]} />

      {/* drapes tied back at both sides */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-[24%] max-w-[300px] sm:w-[20%]"
        initial={intro ? { x: "-30%" } : false}
        animate={{ x: 0 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Drape className="h-full w-full" />
      </motion.div>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[24%] max-w-[300px] sm:w-[20%]"
        initial={intro ? { x: "30%" } : false}
        animate={{ x: 0 }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <Drape className="h-full w-full" flip />
      </motion.div>
      {children}
    </div>
  );
}
