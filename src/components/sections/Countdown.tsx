"use client";

import { flowersOf } from "@/lib/themes";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { dots, fileId, mainEventOf } from "@/lib/format";
import { useArt, useTheme, useWedding } from "../WeddingContext";
import { fromEvent } from "@/lib/calendar";
import AddToCalendar from "../AddToCalendar";
import Art, { Corners } from "../Art";
import { DrawDivider, Reveal, WriteOn } from "../ui";
import { T } from "../Lang";

function diff(target: number, now: number) {
  const ms = Math.max(0, target - now);
  return {
    done: ms === 0,
    parts: [
      { label: "Days", labelHi: "दिन", value: Math.floor(ms / 86_400_000) },
      { label: "Hours", labelHi: "घंटे", value: Math.floor(ms / 3_600_000) % 24 },
      { label: "Minutes", labelHi: "मिनट", value: Math.floor(ms / 60_000) % 60 },
      { label: "Seconds", labelHi: "सेकंड", value: Math.floor(ms / 1000) % 60 },
    ],
  };
}

/** A number that rolls softly when it changes. */
function Roll({ value, ready, pad = 2, className }: { value: number; ready: boolean; pad?: number; className: string }) {
  const text = ready ? String(value).padStart(pad, "0") : "–".repeat(pad);
  return (
    <span className={`relative inline-flex overflow-hidden ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={text}
          initial={{ y: "-60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "60%", opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="tabular-nums"
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export default function Countdown() {
  const theme = useTheme();
  const { art } = theme;
  const flower = flowersOf(theme)[0];
  const pick = useArt();
  const style = art.layout.countdown;
  const w = useWedding();
  const TARGET = new Date(w.weddingDateISO).getTime();
  const main = mainEventOf(w);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const ready = now !== null;
  const d = diff(TARGET, now ?? TARGET - 1);

  return (
    <section id="countdown" aria-labelledby="countdown-title" className="texture-jaali ornate-top relative isolate overflow-hidden bg-ivory-deep/70 pb-20 pt-20 sm:pb-24 sm:pt-28">
      <Corners name={art.corner} className="w-24 sm:w-36 lg:w-44" />
      <Corners name={art.corner} bottom className="w-24 sm:w-36 lg:w-44" />

      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <Reveal>
          <p className="eyebrow">
            <T en="Counting down to forever" hi="शुभ घड़ी की प्रतीक्षा" />
          </p>
          <h2 id="countdown-title" className="mt-2 font-script text-[clamp(2.5rem,11vw,4.5rem)] leading-tight text-maroon">
            <WriteOn>
              <T en="The Auspicious Day" hi="शुभ दिन" />
            </WriteOn>
          </h2>
          <DrawDivider />
        </Reveal>

        {d.done && ready ? (
          <Reveal className="mt-12">
            <p className="font-script text-5xl text-maroon"><T en="The celebrations have begun!" hi="उत्सव आरंभ हो गया!" /></p>
          </Reveal>
        ) : (
          /* four identical tiles — their shape depends on the theme */
          <div
            className={`mx-auto mt-12 grid max-w-3xl grid-cols-4 ${style === "minimal" ? "divide-x divide-gold/40" : "gap-2.5 sm:gap-5"}`}
            role="timer"
            aria-label={ready ? `${d.parts[0].value} days to go` : "Countdown"}
          >
            {d.parts.map((p, i) => (
              <Reveal key={p.label} delay={i * 0.08} className={`group relative ${style === "arches" || style === "circles" ? "pt-3 sm:pt-4" : ""}`}>
                {(style === "arches" || style === "circles") && (
                  /* the flower gives a little pop every time its number changes */
                  <div className="absolute left-1/2 top-0 z-10 w-7 -translate-x-1/2 sm:w-11">
                    <motion.div key={ready ? p.value : "x"} initial={{ scale: 0.7, rotate: -18 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 380, damping: 12 }}>
                      <Art name={style === "circles" ? flower : pick("single_pink_rose_drop_asset")} sizes="48px" className="h-auto w-full drop-shadow-sm" />
                    </motion.div>
                  </div>
                )}
                {style === "arches" && (
                  <div className="relative flex aspect-[3/4] flex-col items-center justify-center rounded-b-2xl rounded-t-full border border-gold/60 bg-gradient-to-b from-ivory to-champagne pt-[18%] shadow-card transition duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_24px_40px_-24px_rgba(86,20,32,.5)]">
                    <div className="pointer-events-none absolute inset-[5px] rounded-b-xl rounded-t-full border border-gold/30 sm:inset-2" />
                    <Roll value={p.value} ready={ready} className="font-display text-[1.9rem] font-light leading-none text-maroon sm:text-6xl" />
                    <span className="mt-1.5 font-display text-[0.62rem] uppercase tracking-[0.12em] text-gold-deep sm:mt-3 sm:text-xs sm:tracking-[0.25em]">
                      <T en={p.label} hi={p.labelHi} />
                    </span>
                  </div>
                )}
                {style === "circles" && (
                  <div className="relative flex aspect-square flex-col items-center justify-center rounded-full border-2 border-gold/60 bg-[radial-gradient(circle_at_50%_35%,rgb(var(--c-ivory)),rgb(var(--c-champagne)))] shadow-card transition duration-500 group-hover:-translate-y-1">
                    <div className="pointer-events-none absolute inset-1 rounded-full border border-dashed border-gold/50 sm:inset-1.5" />
                    <Roll value={p.value} ready={ready} className="font-display text-[1.6rem] font-light leading-none text-maroon sm:text-5xl" />
                    <span className="mt-1 font-display text-[0.5rem] uppercase tracking-[0.16em] text-gold-deep sm:mt-2 sm:text-[0.7rem] sm:tracking-[0.22em]">
                      <T en={p.label} hi={p.labelHi} />
                    </span>
                  </div>
                )}
                {style === "panels" && (
                  <div className="relative flex aspect-[4/5] flex-col overflow-hidden rounded-md border border-gold/70 bg-ivory shadow-card transition duration-500 group-hover:-translate-y-1">
                    <div className="pointer-events-none absolute inset-1 rounded-sm border border-gold/35" />
                    <div className="flex flex-1 items-center justify-center">
                      <Roll value={p.value} ready={ready} className="font-display text-[1.8rem] font-light leading-none text-maroon sm:text-6xl" />
                    </div>
                    <span className="relative bg-maroon py-1.5 text-center font-display text-[0.5rem] uppercase tracking-[0.16em] text-ivory sm:py-2.5 sm:text-xs sm:tracking-[0.25em]">
                      <T en={p.label} hi={p.labelHi} />
                    </span>
                  </div>
                )}
                {style === "minimal" && (
                  <div className="flex flex-col items-center py-2">
                    <Roll value={p.value} ready={ready} className="font-serif text-[2.4rem] font-normal leading-none text-ink sm:text-7xl" />
                    <span className="mt-3 font-display text-[0.62rem] uppercase tracking-[0.2em] text-ink-soft sm:text-xs">
                      <T en={p.label} hi={p.labelHi} />
                    </span>
                  </div>
                )}
              </Reveal>
            ))}
          </div>
        )}

        <Reveal delay={0.3} className="mt-9 flex flex-col items-center gap-4">
          <p className="font-serif text-lg italic text-ink-soft sm:text-xl">
            <T
              en={<>{main.day}, {main.dateLabel}<br />{dots(main.time, w.city)}</>}
              hi={<>{main.dayHi}, {main.dateLabelHi}<br />{dots(main.timeHi, w.cityHi)}</>}
            />
          </p>
          <AddToCalendar items={[fromEvent(main, w)]} label={<T en="Save the Date" hi="तिथि सहेजें" />} variant="primary" filename={`${fileId(w)}-save-the-date.ics`} dropUp />
        </Reveal>
      </div>
    </section>
  );
}
