"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BUSINESS, whatsappOrderUrl } from "@/lib/site";
import { WHATSAPP_TEMPLATE } from "@/lib/order";
import Price, { Off } from "../Price";
import WhatsAppIcon from "../WhatsAppIcon";
import { colorOf, hex, mixedColor, themes, type Theme } from "@/lib/themes";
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

export { mixedColor };

const swatch = (c: Theme["colors"][number]) => `linear-gradient(135deg, ${hex(c.palette.paper)} 0 48%, ${hex(c.palette.primary)} 52% 100%)`;

/**
 * One design: picture, name, price, its colours, and three ways on: the live demo, WhatsApp, the order form
 * (each with this design and the colour picked here). Nothing in it waits for an animation.
 * `compact`: on phones only the picture and the name, five to a row; price, WhatsApp and Order are on the demo it opens.
 */
export function TemplateCard({ t, i, eager = false, compact = false }: { t: Theme; i: number; eager?: boolean; compact?: boolean }) {
  const [colorId, setColorId] = useState(mixedColor(t, i));
  const c = colorOf(t, colorId);
  const demo = `/demo/${t.id}/?color=${c.id}`;
  const file = `${t.id}-${c.id}.webp`;
  const more = compact ? "max-sm:hidden" : "";
  return (
    <article data-design={t.id} data-design-color={c.id} className="flex h-full min-w-0 flex-col">
      {/* same tab: in-app browsers (Instagram, Facebook) handle that best, and Back returns here */}
      <Link href={demo} prefetch={false} className={`group relative block overflow-hidden rounded-[1.1rem] border border-gold/20 bg-champagne ${compact ? "max-sm:rounded-[0.7rem]" : ""}`} aria-label={`${t.name} in ${c.name}: open the live demo`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- small, ready-sized copies (THUMBS=1 in scripts/shoot-previews.mjs, then scripts/phone-pictures.mjs) */}
        <img src={`/themes/thumb/${file}`} {...(compact ? { srcSet: `/phone/thumb/${file} 240w, /themes/thumb/${file} 360w`, sizes: "(max-width: 639px) 18vw, 300px" } : {})} alt={`${t.name} wedding invitation, ${c.name}`} width={360} height={480} loading={eager ? "eager" : "lazy"} decoding="async" className="aspect-[3/4] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
      </Link>
      <div className={`flex items-start justify-between gap-2 ${compact ? "mt-1.5 sm:mt-3" : "mt-3"}`}>
        <h3 className={`min-w-0 font-medium leading-tight text-ink sm:text-[1.15rem] ${compact ? "text-[0.72rem] max-[374px]:text-[0.66rem] max-sm:w-full max-sm:text-center" : "text-[1.02rem]"}`}>
          <Link href={demo} prefetch={false} tabIndex={-1}>{t.name}</Link>
        </h3>
        <div className={`-my-1.5 -mr-1 flex shrink-0 ${more}`} role="radiogroup" aria-label={`${t.name} colours`}>
          {t.colors.slice(0, 4).map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={x.id === c.id} aria-label={x.name} title={x.name} onClick={() => setColorId(x.id)} className="grid h-8 w-[1.45rem] place-items-center sm:w-7">
              <span className={`block h-4 w-4 rounded-full border sm:h-5 sm:w-5 ${x.id === c.id ? "border-gold ring-2 ring-gold/50" : "border-ink/25"}`} style={{ background: swatch(x) }} />
            </button>
          ))}
        </div>
      </div>
      <p className={`mt-0.5 text-[0.86rem] text-ink-soft ${more}`}>{t.tags[0]}</p>
      <p className={`mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[1.12rem] max-[374px]:text-[1rem] font-medium text-ink ${more}`}><Price amount={BUSINESS.priceSite} /> <Off className="text-[0.72rem] max-[374px]:text-[0.66rem]" /></p>
      <div className={`mt-auto grid grid-cols-2 gap-2 pt-2.5 text-[0.92rem] font-medium ${more}`}>
        <Link href={demo} prefetch={false} className="press inline-flex min-h-[44px] items-center justify-center rounded-full border border-ink/25 text-ink">
          Demo
        </Link>
        <Link href={`/order/?theme=${t.id}&color=${c.id}`} prefetch={false} aria-label={`Order ${t.name}`} className="press inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#F1A532]/70 text-[#F6D9A8]">
          Order
        </Link>
        <a
          href={whatsappOrderUrl(WHATSAPP_TEMPLATE(`${t.name}, ${c.name}`))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Order ${t.name} on WhatsApp`}
          className="press col-span-2 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#25D366] text-[#062a12]"
        >
          <WhatsAppIcon className="h-[1.1rem] w-[1.1rem] shrink-0" /> WhatsApp
        </a>
      </div>
    </article>
  );
}

const TAG_ORDER = ["Hindu", "Devotional", "Nikah", "Punjabi", "Sikh", "Christian", "South Indian", "North Indian", "Royal", "Modern", "Minimal", "Garden", "Dark", "Reception", "Destination", "Haldi & Mehendi"];

/** The collection: filter chips, then every design. On phones five small pictures to a row (with six, the longer names run into each other) */
export default function Gallery() {
  // ceremony first (Hindu, Nikah, Punjabi, Christian…), then style; "Muslim" is the same set as "Nikah"
  const tags = useMemo(() => {
    // one row of chips: only tags shared by two or more templates ("Muslim" = "Nikah", "Sikh" sits under "Punjabi")
    const all = Array.from(new Set(themes.flatMap((t) => t.tags))).filter((g) => g !== "Muslim" && themes.filter((t) => t.tags.includes(g)).length > 1);
    return ["All", ...all.sort((a, b) => (TAG_ORDER.indexOf(a) + 1 || 99) - (TAG_ORDER.indexOf(b) + 1 || 99))];
  }, []);
  const [tag, setTag] = useState("All");
  // the "for every ceremony" tiles pick a filter, then scroll here
  useEffect(() => {
    const on = (e: Event) => setTag((e as CustomEvent<string>).detail);
    window.addEventListener("gallery-tag", on);
    return () => window.removeEventListener("gallery-tag", on);
  }, []);
  const shown = tag === "All" ? themes : themes.filter((t) => t.tags.includes(tag));
  return (
    <>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden" role="group" aria-label="Filter designs">
        {tags.map((g) => (
          <button key={g} type="button" aria-pressed={tag === g} data-on={tag === g || undefined} onClick={() => setTag(g)} className="glass-chip min-h-[40px] shrink-0 whitespace-nowrap rounded-full px-4 text-[0.92rem]">
            {g}
            {g !== "All" && <span className="ml-1 opacity-60">{themes.filter((t) => t.tags.includes(g)).length}</span>}
          </button>
        ))}
      </div>
      <p className="mt-3 text-[0.9rem] text-ash sm:hidden">{shown.length} designs. Tap one to open its demo.</p>
      <div className="mt-2.5 grid grid-cols-5 gap-x-2 gap-y-3.5 max-[374px]:gap-x-1.5 sm:mt-7 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4">
        {shown.map((t, i) => (
          <TemplateCard key={t.id} t={t} i={themes.indexOf(t)} eager={i < 5} compact />
        ))}
      </div>
    </>
  );
}
