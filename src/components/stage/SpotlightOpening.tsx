"use client";

import { motion, useReducedMotion } from "framer-motion";
import { monogram } from "@/lib/format";
import { useGuest, useWedding } from "../WeddingContext";
import { T } from "../Lang";
import Sparkles from "../Sparkles";
import Glitter from "./Glitter";
import Stage from "./Stage";
import StageTitle from "./StageTitle";

/**
 * Opening for Crimson Stage, in three beats:
 *   1. a screen of fine red glitter with the couple's monogram — tap it;
 *   2. the glitter falls away and two red satin curtains are drawn back;
 *   3. a spotlight finds the couple's names on the stage behind.
 * Transform and opacity only, so it stays smooth on phones.
 */

const EASE = [0.65, 0, 0.35, 1] as const;
const DRAW = [0.5, 0, 0.15, 1] as const;

export default function SpotlightOpening({ opening, onOpen }: { opening: boolean; onOpen: () => void }) {
  const w = useWedding();
  const [m1, m2] = monogram(w);
  const guest = useGuest();
  const reduce = useReducedMotion();

  return (
    <div className="absolute inset-0 overflow-hidden bg-[rgb(var(--c-paper))]">
      {/* 3 · the stage waiting behind the curtains */}
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={reduce ? { opacity: opening ? 1 : 0 } : { scale: opening ? 1 : 1.08, opacity: opening ? 1 : 0.6 }}
        transition={{ duration: 2.6, ease: EASE, delay: opening ? 0.7 : 0 }}
      >
        <Stage className="flex h-full items-center justify-center">
          {opening && <StageTitle delay={1.5} />}
        </Stage>
      </motion.div>

      {/* 2 · two satin curtains, drawn back to the sides */}
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden="true"
          className={`satin absolute inset-y-0 w-[51%] ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
          style={{ willChange: "transform" }}
          initial={false}
          animate={reduce ? { opacity: opening ? 0 : 1 } : opening ? { scaleX: 0.1, opacity: [1, 1, 0] } : { scaleX: 1, opacity: 1 }}
          transition={reduce ? { duration: 0.6, delay: opening ? 0.4 : 0 } : { scaleX: { duration: 1.9, ease: DRAW, delay: 0.75 }, opacity: { duration: 2.6, times: [0, 0.75, 1], delay: 0.75 } }}
        >
          <div className={`absolute inset-y-0 w-12 ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"} from-black/60 to-transparent`} />
          <div className="satin-sheen absolute inset-0" />
        </motion.div>
      ))}

      {/* 1 · the glitter screen */}
      <motion.div
        className="absolute inset-0 z-10"
        initial={false}
        animate={opening ? { opacity: 0, scale: reduce ? 1 : 1.12 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
        style={{ pointerEvents: opening ? "none" : "auto" }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(70%_55%_at_50%_45%,rgb(var(--c-wash)),rgb(var(--c-paper))_85%)]" />
        <Glitter className="absolute inset-0" density={0.045} />
        <Sparkles count={30} mobileCount={18} tones={["white", "rose", "white", "gold"]} className="pointer-events-none absolute inset-0" />
        <button type="button" onClick={onOpen} disabled={opening} aria-label="Open the invitation" className="absolute inset-0 cursor-pointer focus:outline-none" />

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          {guest && (
            <p className="mb-3 font-serif text-xl italic text-ink">
              <T en={`Dear ${guest}`} hi={`प्रिय ${guest}`} />
            </p>
          )}
          <p className="stage-caps">
            <T en="You are invited" hi="आप आमंत्रित हैं" />
          </p>
          {/* the monogram seal — tap to open */}
          <motion.button
            type="button"
            onClick={onOpen}
            disabled={opening}
            aria-label="Break the seal and open the curtains"
            className="pointer-events-auto relative mt-8 flex h-36 w-36 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--c-ink))] sm:h-40 sm:w-40"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
          >
            <span aria-hidden="true" className="stage-ring absolute inset-0 rounded-full" />
            <span aria-hidden="true" className="absolute inset-2 rounded-full border border-[rgb(var(--c-ink)/0.55)] bg-[rgb(var(--c-paper)/0.55)] backdrop-blur-[2px]" />
            <span aria-hidden="true" className="absolute inset-[13px] rounded-full border border-[rgb(var(--c-ink)/0.2)]" />
            <span className="relative font-script text-5xl text-ink sm:text-6xl">
              {m1}
              <span className="mx-0.5 font-serif text-2xl italic text-ink-soft">&amp;</span>
              {m2}
            </span>
          </motion.button>
          <p className="mt-8 font-serif text-lg italic text-ink">
            <T en="Tap to open" hi="खोलने के लिए टैप करें" />
          </p>
          <p className="stage-caps mt-2 !text-[0.6rem] opacity-80">
            <T en="Best with sound on" hi="आवाज़ के साथ देखें" />
          </p>
        </div>
      </motion.div>
    </div>
  );
}
