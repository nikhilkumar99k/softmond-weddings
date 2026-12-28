"use client";

import { Play } from "lucide-react";
import { useState } from "react";
import { replayInvitation } from "./Hashtag";
import { useColorId } from "./ThemeRoot";
import { useDemo, useTheme } from "./WeddingContext";

/**
 * Demo pages only: the design's opening (palace doors, curtains, the sealed envelope…), played when the visitor asks for it.
 * On a couple's own invitation the opening comes first, before the page; here the names and the price do. It is dark, like
 * Softmond's bars, so it reads as a note about the product and not as a part of the invitation.
 * Pictures: public/themes/opening/<design>-<colour>.webp (OPENINGS=1 in scripts/shoot-previews.mjs).
 */
export default function OpeningShowcase() {
  const demo = useDemo();
  const theme = useTheme();
  const color = useColorId();
  const [missing, setMissing] = useState(false);
  if (!demo) return null;
  return (
    <section data-demo-only data-place="opening-animation" aria-labelledby="opening-h" className="relative z-20 bg-[#0C0B0A] px-5 py-12 font-display text-[#ECE4D6] sm:py-16">
      <div className="mx-auto flex max-w-3xl items-center gap-5 sm:gap-10">
        {!missing && (
          <button type="button" onClick={replayInvitation} tabIndex={-1} aria-hidden="true" className="relative w-[7.5rem] shrink-0 overflow-hidden rounded-2xl border border-white/15 transition active:scale-[.98] sm:w-[11rem]">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small, ready-sized still */}
            <img src={`/themes/opening/${theme.id}-${color}.webp`} alt="" width={300} height={530} loading="lazy" decoding="async" onError={() => setMissing(true)} className="block h-auto w-full" />
            <span className="absolute inset-0 grid place-items-center bg-black/15">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-[#0C0B0A]/75 text-[#F6D9A8] backdrop-blur-sm">
                <Play className="h-5 w-5 translate-x-[1px] fill-current" />
              </span>
            </span>
          </button>
        )}
        <div className="min-w-0">
          <h2 id="opening-h" className="text-balance text-[1.45rem] leading-tight sm:text-[2rem]">
            Opening animation dekhein
          </h2>
          <p className="mt-2.5 max-w-sm text-[0.98rem] leading-relaxed text-[#C9C0B1]">Aapke guests link kholenge to sabse pehle yeh dikhega, phir aapki invitation khulegi.</p>
          <button type="button" onClick={replayInvitation} className="mt-5 inline-flex min-h-[2.9rem] items-center gap-2.5 rounded-full border border-[#F1A532]/70 px-5 text-[0.98rem] text-[#F6D9A8] transition hover:bg-[#F1A532]/10 active:scale-[.98]">
            <Play className="h-4 w-4 fill-current" aria-hidden="true" /> Animation chalayein
          </button>
        </div>
      </div>
    </section>
  );
}
