"use client";

import Link from "next/link";
import { ArrowRight, Eye, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { demos } from "@/data/demos";
import { coupleLine } from "@/lib/format";
import { BUSINESS, whatsappOrderUrl } from "@/lib/site";
import { WHATSAPP_TEMPLATE } from "@/lib/order";
import Price from "../Price";
import WhatsAppIcon from "../WhatsAppIcon";
import { colorOf, hex, themes, type Theme } from "@/lib/themes";
import { Reveal } from "../ui";
import IPhone from "./IPhone";

/** A template's preview screenshot on a real-looking iPhone */
export function Phone({ theme, color, className = "", eager = false, movement = "none" }: { theme: Theme; color?: string; className?: string; eager?: boolean; movement?: "tilt" | "none" }) {
  const c = colorOf(theme, color);
  return (
    <IPhone bar={hex(c.palette.paper)} dark={c.dark} tone={c.dark ? "black" : "desert"} className={className} movement={movement}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/themes/${theme.id}-${c.id}.jpg`} alt={`${theme.name} · ${c.name} preview`} className="h-full w-full object-cover object-top" loading={eager ? "eager" : "lazy"} />
    </IPhone>
  );
}

/** alternate light and dark so the collection reads as a mix: even cards light, odd cards dark (when the template has one) */
export const mixedColor = (t: Theme, i: number) => (i % 2 ? t.colors.find((c) => c.dark) : t.colors.find((c) => !c.dark))?.id ?? t.colors[0].id;

const swatch = (c: Theme["colors"][number]) => `linear-gradient(135deg, ${hex(c.palette.paper)} 0 48%, ${hex(c.palette.primary)} 52% 100%)`;

/** One template: its preview, and its colour options as dots below it */
export function TemplateCard({ t, i }: { t: Theme; i: number }) {
  const [colorId, setColorId] = useState(mixedColor(t, i));
  const c = colorOf(t, colorId);
  const signature = t.id === themes[0].id; // the hero product
  return (
    <Reveal
      delay={(i % 3) * 0.07}
      className={`relative flex flex-col items-center text-center ${signature ? "col-span-2 sm:col-span-1 rounded-[2rem] bg-[radial-gradient(80%_60%_at_50%_30%,rgb(var(--c-gold)/.28),transparent_75%)] px-3 pb-6 pt-12 ring-2 ring-gold/70 shadow-[0_30px_60px_-30px_rgb(var(--c-maroon-deep)/.4)]" : ""}`}
    >
      {signature && (
        <span className="absolute -top-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-maroon via-maroon-light to-maroon px-4 py-2 font-display text-[0.62rem] uppercase tracking-[0.18em] text-ivory shadow-card">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden="true" /> Our signature design · Best seller
        </span>
      )}
      <Link href={`/demo/${t.id}?color=${c.id}`} target="_blank" rel="noopener" className={`group block w-full ${signature ? "max-w-[14.5rem]" : "max-w-[14.5rem] max-sm:px-1"}`} aria-label={`${t.name} in ${c.name} — live demo`}>
        <Phone theme={t} color={c.id} movement="tilt" className="transition duration-500 group-hover:-translate-y-1.5" />
      </Link>

      {/* colour options, right under the template */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2" role="radiogroup" aria-label={`${t.name} colours`}>
        {t.colors.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={x.id === c.id}
            aria-label={x.name}
            title={x.name}
            onClick={() => setColorId(x.id)}
            className={`h-8 w-8 rounded-full border-2 transition sm:h-7 sm:w-7 ${x.id === c.id ? "scale-110 border-maroon" : "border-white/70 hover:scale-105"} shadow-sm`}
            style={{ background: swatch(x) }}
          />
        ))}
      </div>
      <p className="mt-1.5 font-display text-[0.55rem] uppercase tracking-[0.16em] text-ink-soft sm:text-[0.62rem] sm:tracking-[0.18em]">
        {c.name}
        {c.dark && " · dark"}
      </p>

      <div className={`mt-3 flex-wrap items-center justify-center gap-1.5 ${signature ? "flex" : "hidden sm:flex"}`}>
        <span className={`rounded-full px-2.5 py-1 font-display text-[0.58rem] uppercase tracking-[0.18em] ${t.tier === "Signature" ? "bg-maroon text-ivory" : "border border-gold/60 text-gold-deep"}`}>{t.tier}</span>
        {t.tags.map((g) => (
          <span key={g} className="rounded-full bg-champagne/70 px-2.5 py-1 font-display text-[0.58rem] uppercase tracking-[0.16em] text-ink-soft">
            {g}
          </span>
        ))}
      </div>
      <h3 className={`mt-2 font-script leading-tight text-maroon sm:mt-3 sm:text-[2.3rem] ${signature ? "text-[2.3rem]" : "text-[1.7rem]"}`}>{t.name}</h3>
      <p className={`mt-1 max-w-xs text-balance font-serif text-base leading-snug text-ink-soft ${signature ? "" : "max-sm:hidden"}`}>{t.tagline}</p>
      <p className="mt-1 font-serif text-sm italic text-ink-soft/80 max-sm:hidden">Demo: {coupleLine(demos[t.id])}</p>
      <p className="mt-1 font-display text-lg text-ink sm:mt-2 sm:text-xl"><Price amount={BUSINESS.priceSite} /></p>
      {/* three ways forward: see it live, ask on WhatsApp, or order it */}
      <div className="mt-3 grid w-full max-w-[15rem] grid-cols-2 gap-2">
        <Link href={`/demo/${t.id}?color=${c.id}`} target="_blank" rel="noopener" className="btn-outline min-h-[42px] !gap-1 !px-1 !py-2 !text-[0.6rem] !tracking-[0.05em] sm:!gap-1.5 sm:!py-2.5 sm:!text-[0.66rem] sm:!tracking-[0.12em]">
          <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> Demo
        </Link>
        <a
          href={whatsappOrderUrl(WHATSAPP_TEMPLATE(`${t.name}, ${c.name}`))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Order ${t.name} on WhatsApp`}
          className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-full border border-[#25D366] bg-[#25D366]/10 px-1 py-2 font-display text-[0.6rem] uppercase tracking-[0.05em] text-[#128C4B] transition hover:bg-[#25D366] hover:text-white sm:gap-1.5 sm:py-2.5 sm:text-[0.66rem] sm:tracking-[0.12em]"
        >
          <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" /> WhatsApp
        </a>
        <Link href={`/order?theme=${t.id}&color=${c.id}`} className="btn-primary col-span-2 min-h-[44px] !py-2.5 !text-[0.64rem] sm:!text-[0.7rem]">
          Order now <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Reveal>
  );
}

/** phones show this many designs first, the rest behind "Show all" */
const PHONE_FIRST = 7;

const TAG_ORDER = ["Hindu", "Nikah", "Punjabi", "Sikh", "Christian", "South Indian", "North Indian", "Royal", "Modern", "Minimal", "Garden", "Dark", "Reception", "Destination", "Haldi & Mehendi"];

/** The collection: filter chips, then one card per template */
export default function Gallery() {
  // ceremony first (Hindu, Nikah, Punjabi, Christian…), then style; "Muslim" is the same set as "Nikah"
  const tags = useMemo(() => {
    // one row of chips: only tags shared by two or more templates ("Muslim" = "Nikah", "Sikh" sits under "Punjabi")
    const all = Array.from(new Set(themes.flatMap((t) => t.tags))).filter((g) => g !== "Muslim" && themes.filter((t) => t.tags.includes(g)).length > 1);
    return ["All", ...all.sort((a, b) => (TAG_ORDER.indexOf(a) + 1 || 99) - (TAG_ORDER.indexOf(b) + 1 || 99))];
  }, []);
  const [tag, setTag] = useState("All");
  const [showAll, setShowAll] = useState(false);
  // the "for every ceremony" tiles pick a filter, then scroll here
  useEffect(() => {
    const on = (e: Event) => setTag((e as CustomEvent<string>).detail);
    window.addEventListener("gallery-tag", on);
    return () => window.removeEventListener("gallery-tag", on);
  }, []);
  const shown = tag === "All" ? themes : themes.filter((t) => t.tags.includes(tag));
  return (
    <>
      <div className="-mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filter templates">
        {tags.map((g) => (
          <button
            key={g}
            type="button"
            role="tab"
            aria-selected={tag === g}
            onClick={() => setTag(g)}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 font-display text-[0.7rem] uppercase tracking-[0.14em] transition ${tag === g ? "border-maroon bg-maroon text-ivory" : "border-gold/50 bg-ivory/70 text-ink hover:border-maroon/60"}`}
          >
            {g}
            {g !== "All" && <span className="ml-1 opacity-60">{themes.filter((t) => t.tags.includes(g)).length}</span>}
          </button>
        ))}
      </div>
      <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-8 sm:gap-y-16 lg:grid-cols-3">
        {shown.map((t, i) => (
          <div key={t.id} className={`contents ${!showAll && i >= PHONE_FIRST ? "max-sm:[&>*]:hidden" : ""}`}>
            <TemplateCard t={t} i={i} />
          </div>
        ))}
      </div>
      {!showAll && shown.length > PHONE_FIRST && (
        <div className="mt-10 text-center sm:hidden">
          <button type="button" onClick={() => setShowAll(true)} className="btn-outline w-full">
            Show all {shown.length} designs
          </button>
        </div>
      )}
    </>
  );
}

/** Every template gliding across the screen — so visitors see the whole range at once. Two rows run opposite ways, light and dark interleaved. */
export function TemplateMarquee({ row = 0, reverse = false, speed = 80 }: { row?: 0 | 1; reverse?: boolean; speed?: number }) {
  const items = themes.map((t, i) => ({ t, c: mixedColor(t, i + row) }));
  const ordered = row ? [...items.slice(themes.length / 2), ...items.slice(0, themes.length / 2)] : items;
  return (
    <div className="group relative overflow-hidden py-3 [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]" aria-label={row ? undefined : "All templates"} aria-hidden={row ? true : undefined}>
      <div className="flex w-max gap-5 group-hover:[animation-play-state:paused] motion-reduce:!animate-none" style={{ animation: `${reverse ? "marquee-rev" : "marquee"} ${speed}s linear infinite` }}>
        {[...ordered, ...ordered].map(({ t, c }, i) => (
          <Link key={i} href={`/demo/${t.id}?color=${c}`} target="_blank" rel="noopener" className="w-[8.5rem] shrink-0 transition duration-500 hover:-translate-y-2 sm:w-[10.5rem]" aria-label={`${t.name} live demo`} tabIndex={row || i >= ordered.length ? -1 : 0} aria-hidden={row ? undefined : i >= ordered.length}>
            <Phone theme={t} color={c} eager={i < 6} />
            <p className="mt-2 text-center font-display text-[0.6rem] uppercase tracking-[0.16em] text-ink-soft">{t.name}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
