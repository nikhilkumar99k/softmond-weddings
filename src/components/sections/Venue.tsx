"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, ExternalLink, MapPin, Navigation } from "lucide-react";
import { useState } from "react";
import { dots, mainEventOf, mapsDirectionsUrl, mapsEmbedUrl, mapsSearchUrl, shortDate, shortDateHi, venueOf } from "@/lib/format";
import type { Wedding, WeddingEvent } from "@/lib/types";
import Art, { Corners, type ArtName } from "../Art";
import { useArt, useWedding } from "../WeddingContext";
import { T } from "../Lang";
import { Reveal, SectionHeading } from "../ui";

/** "26–27 Feb" style label for the days held at one venue */
function days(evs: WeddingEvent[], hi = false) {
  const lbl = [...new Set(evs.map((e) => (hi ? shortDateHi(e) : shortDate(e))))]; // two events on one day → one date
  if (lbl.length === 1) return lbl[0];
  const [d1] = lbl[0].split(" ");
  const [d2, ...m] = lbl[lbl.length - 1].split(" ");
  return `${d1}–${d2} ${m.join(" ")}`;
}

/** one tab per venue, the main ceremony's venue first */
function venueTabs(w: Wedding) {
  const mainId = mainEventOf(w).venue;
  const ids = [mainId, ...w.venues.map((v) => v.id).filter((id) => id !== mainId)];
  return ids
    .map((id) => {
      const v = venueOf(w, id);
      const evs = w.events.filter((e) => e.venue === id);
      return evs.length ? { id, label: `${days(evs)} · ${v.short}`, labelHi: `${days(evs, true)} · ${v.shortHi || v.short}` } : null;
    })
    .filter((t): t is { id: string; label: string; labelHi: string } => t !== null);
}

export default function Venue() {
  const pick = useArt();
  const w = useWedding();
  const tabs = venueTabs(w);
  const [[active, dir], setState] = useState<[string, number]>([tabs[0].id, 0]);
  const order = tabs.map((t) => t.id);
  const select = (id: string) => {
    if (id === active) return;
    setState([id, order.indexOf(id) > order.indexOf(active) ? 1 : -1]);
  };
  const [copied, setCopied] = useState(false);
  const v = venueOf(w, active);
  const here = w.events.filter((e) => e.venue === active);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(v.address.startsWith(v.name) ? v.address : `${v.name}, ${v.address}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <section id="venue" aria-label="Venues and directions" className="texture-buti ornate-top relative isolate overflow-hidden bg-ivory-deep/70 pb-12 pt-24 sm:pb-16 sm:pt-28">
      <Corners name={pick("corner_gold_filigree_bracket")} className="w-20 opacity-90 sm:w-28 lg:w-32" />
      <Art name={pick("floral_gate_pillar_column")} sizes="140px" className="deco absolute left-3 top-1/2 -z-10 hidden h-[60%] w-auto -translate-y-1/3 2xl:block" />
      <Art name={pick("floral_gate_pillar_column")} sizes="140px" className="deco absolute right-3 top-1/2 -z-10 hidden h-[60%] w-auto -translate-y-1/3 -scale-x-100 2xl:block" />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow={<T en="Venue & Location" hi="स्थान एवं पता" />}
          title={<T en="Finding Your Way" hi="आपका मार्ग" />}
        />

        {tabs.length > 1 && (
        <Reveal className={`mx-auto mb-10 flex w-full rounded-full border border-gold/40 bg-ivory p-1.5 shadow-card ${tabs.length > 2 ? "max-w-3xl" : "max-w-xl"}`} role="tablist" aria-label="Choose venue">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active === t.id}
              aria-controls={`venue-panel-${t.id}`}
              id={`venue-tab-${t.id}`}
              onClick={() => select(t.id)}
              className={`relative min-w-0 flex-1 text-balance rounded-full px-1.5 py-3 leading-tight sm:whitespace-nowrap sm:px-2 font-display text-[0.7rem] uppercase tracking-[0.08em] transition-colors sm:text-xs sm:tracking-[0.16em] ${
                active === t.id ? "text-ivory" : "text-maroon hover:text-maroon-deep"
              }`}
            >
              {active === t.id && <motion.span layoutId="venue-pill" className="absolute inset-0 rounded-full bg-maroon" transition={{ type: "spring", bounce: 0.2, duration: 0.5 }} />}
              <span className="relative">
                <T en={t.label} hi={t.labelHi} />
              </span>
            </button>
          ))}
        </Reveal>
        )}

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={active}
            id={`venue-panel-${active}`}
            role="tabpanel"
            aria-labelledby={`venue-tab-${active}`}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 60 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -60 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            // swipe the panel left/right on phones to change venue
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.15}
            dragSnapToOrigin
            onDragEnd={(_, info) => {
              const i = order.indexOf(active);
              if (info.offset.x < -70 && i < order.length - 1) select(order[i + 1]);
              if (info.offset.x > 70 && i > 0) select(order[i - 1]);
            }}
            className="ornate-card grid cursor-grab overflow-hidden active:cursor-grabbing lg:cursor-auto lg:grid-cols-2"
          >
            <div className="flex flex-col">
              <div className="relative flex flex-col items-center border-b border-gold/25 bg-ivory px-6 pb-5 pt-8 text-center">
                <Art
                  name={v.art as ArtName}
                  decorative={false}
                  sizes="(min-width:1024px) 480px, 90vw"
                  className={v.art === "decorated_wedding_home" ? "h-auto w-full max-w-[20rem] drop-shadow-[0_10px_18px_rgba(60,35,10,.15)]" : "h-auto w-full max-w-md drop-shadow-[0_10px_18px_rgba(60,35,10,.18)]"}
                />
                <p className="mt-3 text-balance font-script text-[clamp(1.85rem,7.5vw,2.6rem)] leading-tight text-maroon">
                  <T en={v.name} hi={v.nameHi} />
                </p>
                {v.logo && (
                  <Art name={v.logo as ArtName} decorative={false} sizes="120px" className="mt-3 h-12 w-auto drop-shadow-[0_4px_8px_rgba(0,0,0,.18)] sm:h-14" />
                )}
              </div>
              <div className="flex flex-1 flex-col p-7 sm:p-9">
                {v.subtitle && (
                  <p className="eyebrow">
                    <T en={v.subtitle} hi={v.subtitleHi} />
                  </p>
                )}
                <p className="mt-3 flex items-start gap-3 font-serif text-xl text-ink">
                  <MapPin className="mt-1 h-5 w-5 shrink-0 text-maroon" aria-hidden="true" />
                  <T en={v.address} hi={v.addressHi} />
                </p>
                <ul className="mt-5 space-y-2 border-t border-gold/25 pt-5">
                  {here.map((e) => (
                    <li key={e.id} className="flex items-baseline justify-between gap-3 font-serif text-lg">
                      <span className="text-maroon">
                        <T en={e.title} hi={e.hindi} />
                      </span>
                      <span className="whitespace-nowrap text-base text-ink-soft">
                        <T
                          en={dots(`${e.day.slice(0, 3)}, ${shortDate(e)}`, e.time.replace(" onwards", ""))}
                          hi={dots(`${e.dayHi}, ${shortDateHi(e)}`, e.timeHi.replace(" से", ""))}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-auto grid grid-cols-2 gap-3 pt-7">
                  <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-primary col-span-2">
                    <Navigation className="h-4 w-4" aria-hidden="true" /> <T en="Get Directions" hi="रास्ता देखें" />
                  </a>
                  <a href={mapsSearchUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-outline whitespace-nowrap !px-2 !text-[0.72rem] !tracking-[0.08em] sm:!tracking-[0.12em]">
                    <ExternalLink className="h-4 w-4" aria-hidden="true" /> <T en="Open Maps" hi="मैप खोलें" />
                  </a>
                  <button type="button" onClick={copy} className="btn-outline whitespace-nowrap !px-2 !text-[0.72rem] !tracking-[0.08em] sm:!tracking-[0.12em]" aria-live="polite">
                    {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    {copied ? <T en="Copied" hi="कॉपी हो गया" /> : <T en="Copy Address" hi="पता कॉपी करें" />}
                  </button>
                </div>
              </div>
            </div>
            <div className="relative min-h-[320px] border-t border-gold/30 lg:border-l lg:border-t-0">
              <iframe
                title={`Map showing ${v.name}`}
                src={mapsEmbedUrl(v)}
                className="absolute inset-0 h-full w-full grayscale-[35%] sepia-[20%]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
