"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUp, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { useMusic } from "./MusicProvider";

/** Four little bars that dance while the song plays. */
function Equalizer() {
  return (
    <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
      {[0.9, 0.5, 1, 0.65].map((h, i) => (
        <motion.span
          key={i}
          className="w-[3px] rounded-full bg-maroon"
          initial={{ height: "30%" }}
          animate={{ height: ["30%", `${h * 100}%`, "45%", `${h * 80}%`, "30%"] }}
          transition={{ duration: 1.1 + i * 0.15, repeat: Infinity, ease: "easeInOut", delay: i * 0.12 }}
        />
      ))}
    </span>
  );
}

export default function FloatingControls() {
  const { playing, toggle } = useMusic();
  const [showTop, setShowTop] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 700);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const base =
    "fixed bottom-[calc(1rem+var(--demo-foot,0px))] z-50 flex h-11 w-11 items-center justify-center rounded-full shadow-soft transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:bottom-[calc(1.25rem+var(--demo-foot,0px))] sm:h-12 sm:w-12";

  return (
    <>
      <button
        type="button"
        onClick={toggle}
        data-music-toggle
        aria-label={playing ? "Mute background music" : "Play background music"}
        aria-pressed={playing}
        className={`${base} left-4 border border-gold/60 bg-ivory/95 text-maroon backdrop-blur hover:border-maroon sm:left-5`}
      >
        {playing ? <Equalizer /> : <VolumeX className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className={`${base} right-4 bg-maroon text-ivory hover:bg-maroon-deep sm:right-5`}
          >
            {/* gold ring fills as you read down the invitation */}
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
              <circle cx="24" cy="24" r="21.5" fill="none" stroke="rgb(var(--c-gold-light)/.25)" strokeWidth="2" />
              <motion.circle cx="24" cy="24" r="21.5" fill="none" stroke="rgb(var(--c-gold-light))" strokeWidth="2" strokeLinecap="round" style={{ pathLength: progress }} />
            </svg>
            <ArrowUp className="relative h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
