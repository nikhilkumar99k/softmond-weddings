"use client";

import { motion, useReducedMotion } from "framer-motion";
import { isLatin, names } from "@/lib/format";
import { useGuest, useTheme, useWedding } from "../WeddingContext";
import { T } from "../Lang";
import GlitterScreen from "./GlitterScreen";
import SceneImage from "./SceneImage";

/**
 * Two velvet curtains over the page itself: nothing is drawn behind them, so what appears as they part
 * is the invitation's own first section (the dancing couple, or the painting).
 * First Dance adds a screen of glitter in front; the devotional designs carry the names on the velvet.
 */
const DRAW = [0.55, 0, 0.12, 1] as const;

export default function SceneOpening({ opening, onOpen, onHold }: { opening: boolean; onOpen: () => void; onHold: (on: boolean) => void }) {
  const w = useWedding();
  const guest = useGuest();
  const scene = useTheme().art.scene!;
  const [a, b] = names(w);
  const reduce = useReducedMotion();
  const film = scene.kind === "film";
  const delay = film ? 0.5 : 0.25;
  return (
    <div className="absolute inset-0 overflow-hidden">
      {(["left", "right"] as const).map((side) => (
        <motion.div
          key={side}
          aria-hidden="true"
          className={`scene-velvet scene-tint absolute inset-y-0 w-[50.5%] ${side === "left" ? "left-0 origin-left" : "right-0 origin-right"}`}
          style={{ backgroundImage: `url(/scene/velvet-${scene.curtain}.webp)`, willChange: "transform" }}
          initial={false}
          animate={reduce ? { opacity: opening ? 0 : 1 } : opening ? { scaleX: 0.1, opacity: [1, 1, 0] } : { scaleX: 1, opacity: 1 }}
          transition={reduce ? { duration: 0.5 } : { scaleX: { duration: 2.1, ease: DRAW, delay }, opacity: { duration: 2.5, times: [0, 0.78, 1], delay } }}
        >
          <div className={`absolute inset-y-0 w-14 ${side === "left" ? "right-0 bg-gradient-to-l" : "left-0 bg-gradient-to-r"} from-black/55 to-transparent`} />
        </motion.div>
      ))}

      {film ? (
        <GlitterScreen clearing={opening} onClear={onOpen} onHold={onHold} />
      ) : (
        <>
          {/* tap anywhere on the curtains; the button does the same for keyboards and screen readers */}
          <div aria-hidden="true" onClick={onOpen} className="absolute inset-0 cursor-pointer" />
          <motion.div
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 pb-4 pt-16 text-center text-[#FBE9C8]"
            initial={false}
            animate={{ opacity: opening ? 0 : 1 }}
            transition={{ duration: 0.45 }}
          >
            {w.invocation && (
              <p className={`${isLatin(w.invocation.title) && !scene.mantra ? "font-serif italic" : "font-deva"} text-xl`}>{scene.mantra ?? w.invocation.title}</p>
            )}
            <SceneImage name={`${scene.art}-8`} alt="" priority className="mt-3 h-[min(30svh,17rem)] w-auto drop-shadow-[0_14px_22px_rgba(0,0,0,.45)]" />
            <p className="mt-4 font-serif text-lg italic">
              {guest ? <T en={`Dear ${guest}, you are invited to the wedding of`} hi={`प्रिय ${guest}, आप सादर आमंत्रित हैं`} /> : <T en="You are invited to the wedding of" hi="आप सादर आमंत्रित हैं" />}
            </p>
            <p className="mt-1 font-script text-[clamp(2.3rem,10.5vw,3.6rem)] leading-tight drop-shadow-[0_3px_8px_rgba(0,0,0,.5)]">
              <T en={`${a.en} & ${b.en}`} hi={`${a.hi} & ${b.hi}`} />
            </p>
            <button type="button" onClick={onOpen} disabled={opening} className="scene-btn scene-btn-light pointer-events-auto mt-6">
              <T en="Open the curtains" hi="पर्दा खोलें" />
            </button>
            <p className="mt-3 font-serif text-base italic">
              <T en="Best with sound on" hi="आवाज़ के साथ देखें" />
            </p>
          </motion.div>
        </>
      )}
    </div>
  );
}
