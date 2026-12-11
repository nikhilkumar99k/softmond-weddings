"use client";

import { motion } from "framer-motion";
import { dotDate, isLatin, mainEventOf, names, venueOf } from "@/lib/format";
import { useGuest, useWedding } from "../WeddingContext";
import { T } from "../Lang";

const ease = [0.22, 1, 0.36, 1] as const;
const rise = (delay: number, on: boolean) => ({
  initial: on ? { opacity: 0, y: 14, filter: "blur(6px)" } : false,
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 1.1, delay, ease },
});

/** The words in the spotlight: who invites, the couple's names, the date. */
export default function StageTitle({ animate = true, delay = 0 }: { animate?: boolean; delay?: number }) {
  const w = useWedding();
  const [a, b] = names(w);
  const main = mainEventOf(w);
  const venue = venueOf(w, main.venue);
  const guest = useGuest();
  return (
    <div className="flex flex-col items-center px-6 text-center">
      {w.invocation && (
        <motion.p {...rise(delay, animate)} className={`${isLatin(w.invocation.title) ? "font-serif italic" : "font-deva"} text-base text-ink-soft`}>
          {w.invocation.title}
        </motion.p>
      )}
      <motion.p {...rise(delay + 0.15, animate)} className="stage-caps mt-4">
        <T en="Together with their families" hi="अपने परिवारों के आशीर्वाद सहित" />
      </motion.p>
      <h1 className="mt-5 font-script text-ink">
        <motion.span {...rise(delay + 0.35, animate)} className="stage-glow block text-[clamp(3.6rem,17vw,7rem)] leading-[1.02]">
          <T en={a.en} hi={a.hi} />
        </motion.span>
        <motion.span {...rise(delay + 0.5, animate)} className="block font-serif text-[clamp(1.4rem,5vw,2rem)] italic leading-tight text-ink-soft">
          &amp;
        </motion.span>
        <motion.span {...rise(delay + 0.65, animate)} className="stage-glow block text-[clamp(3.6rem,17vw,7rem)] leading-[1.02]">
          <T en={b.en} hi={b.hi} />
        </motion.span>
      </h1>
      <motion.p {...rise(delay + 0.85, animate)} className="mt-6 max-w-xs text-balance font-serif text-lg italic leading-snug text-ink-soft sm:max-w-sm sm:text-xl">
        {guest ? (
          <T en={`Dear ${guest}, you are warmly invited to celebrate their wedding`} hi={`प्रिय ${guest}, उनके विवाह में आप सादर आमंत्रित हैं`} />
        ) : (
          <T en="request the joy of your presence at their wedding" hi="अपने विवाह में आपकी गरिमामयी उपस्थिति के अभिलाषी हैं" />
        )}
      </motion.p>
      <motion.div {...rise(delay + 1.0, animate)} className="mt-7 flex items-center gap-4">
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-[rgb(var(--c-ink)/0.6)]" aria-hidden="true" />
        <p className="font-display text-lg font-light tracking-[0.35em] text-ink sm:text-xl">{dotDate(main)}</p>
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-[rgb(var(--c-ink)/0.6)]" aria-hidden="true" />
      </motion.div>
      <motion.p {...rise(delay + 1.1, animate)} className="stage-caps mt-3 !tracking-[0.3em]">
        <T en={`${venue.short} · ${w.city}`} hi={`${venue.shortHi} · ${w.cityHi}`} />
      </motion.p>
    </div>
  );
}
