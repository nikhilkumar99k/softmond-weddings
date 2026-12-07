"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";
import { GoldDivider } from "./Art";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fade + glide into view once. `x` lets cards arrive from the side. */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  x = 0,
  className,
  ...rest
}: { children: ReactNode; delay?: number; y?: number; x?: number } & HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/**
 * Script titles appear left-to-right, like ink being written.
 * The outer span is what the browser watches (a fully clipped element never counts as "in view");
 * it passes the reveal down to the clipped inner span.
 */
export function WriteOn({ children, className, delay = 0.15 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.span className={`inline-block ${className ?? ""}`} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
      <motion.span
        className="inline-block"
        variants={{
          hidden: { clipPath: "inset(-25% 105% -25% -8%)", opacity: 0.4 },
          show: { clipPath: "inset(-25% -8% -25% -8%)", opacity: 1 },
        }}
        transition={{ duration: 1.5, ease: [0.45, 0, 0.2, 1], delay }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

/** Gold divider that draws open from the centre. */
export function DrawDivider({ className = "mx-auto mt-3 w-56 sm:w-64", delay = 0.5 }: { className?: string; delay?: number }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }}>
      <motion.div
        variants={{ hidden: { scaleX: 0, opacity: 0 }, show: { scaleX: 1, opacity: 1 } }}
        transition={{ duration: 1, ease: EASE, delay }}
      >
        <GoldDivider className="w-full" />
      </motion.div>
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  light = false,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  light?: boolean;
}) {
  return (
    <Reveal className="mx-auto mb-12 max-w-3xl text-center sm:mb-16" y={18}>
      <p className={`eyebrow ${light ? "!text-gold-light" : ""}`}>{eyebrow}</p>
      <h2 className={`mt-2 text-balance font-script text-[clamp(2.5rem,11vw,4.5rem)] leading-tight ${light ? "text-ivory" : "text-maroon"}`}>
        <WriteOn>{title}</WriteOn>
      </h2>
      <DrawDivider />
      {intro && <p className={`mx-auto mt-5 max-w-2xl text-balance font-serif text-lg leading-relaxed sm:text-xl ${light ? "text-ivory/85" : "text-ink-soft"}`}>{intro}</p>}
    </Reveal>
  );
}

/** Blooms into place (scale + quarter turn) — for the "&" crest between bride and groom. */
export function Bloom({ children, className, delay = 0.45 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.4, rotate: -90 }}
      whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ type: "spring", stiffness: 120, damping: 14, delay }}
    >
      {children}
    </motion.div>
  );
}
