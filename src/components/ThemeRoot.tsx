"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { colorOf, flowersOf, hex, petalOf, themeById, themes, themeVars } from "@/lib/themes";
import { whatsappOrderUrl } from "@/lib/site";
import { WHATSAPP_TEMPLATE } from "@/lib/order";
import WhatsAppIcon from "@/components/WhatsAppIcon";

/**
 * Applies a theme's colour option to everything inside (the invitation, its gate and floating buttons).
 * On demo pages it also shows colour swatches (and reads/writes ?color=) so visitors can try every option,
 * a WhatsApp button to ask for this design in this colour, and a link to order it; and, above everything (even the
 * opening), one Softmond row with a Back button to the home page. Its height is --demo-bar (globals.css), which the
 * invitation's own bar and opening sit below: 0 on real invitations, so couples' pages never change, and 0 when the demo
 * plays inside a frame (the home page's hero phone), where the row and the pill are hidden.
 */
export default function ThemeRoot({ themeId, color, demo, children }: { themeId: string; color?: string; demo?: boolean; children: ReactNode }) {
  const theme = themeById(themeId) ?? themes[0];
  const [colorId, setColorId] = useState(colorOf(theme, color).id);

  // demos: the colour picked on the gallery arrives as ?color=…
  useEffect(() => {
    if (!demo) return;
    const c = new URLSearchParams(window.location.search).get("color");
    if (c && theme.colors.some((x) => x.id === c)) setColorId(c);
  }, [demo, theme]);

  const current = colorOf(theme, colorId);
  const pick = (id: string) => {
    setColorId(id);
    const u = new URL(window.location.href);
    u.searchParams.set("color", id);
    window.history.replaceState(null, "", u);
  };

  return (
    <div data-theme={theme.id} data-skin={theme.art.layout.skin} data-color={current.id} data-dark={current.dark || undefined} data-flowers={flowersOf(theme).join(",")} data-petal={petalOf(theme)} data-demo={demo || undefined} className={`theme-root min-h-screen ${demo ? "pt-[var(--demo-bar)]" : ""}`} style={{ ...themeVars(current), "--flower": `url("/art/${flowersOf(theme)[0]}.webp")` } as CSSProperties}>
      {demo && (
        <div data-demo-bar className="fixed inset-x-0 top-0 z-[110] flex h-[var(--demo-bar)] items-center justify-between border-b border-white/10 bg-[#0C0B0A] px-2.5 font-display text-[#ECE4D6] sm:px-5">
          <Link
            href="/"
            prefetch={false} // no fetching the home page's fonts and styles in the background of every demo
            aria-label="Back to the Softmond Weddings home page"
            className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] py-1.5 pl-2 pr-3 text-[0.82rem] transition hover:bg-white/[0.13] active:scale-95"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            Back
          </Link>
          <p className="pointer-events-none absolute inset-x-0 flex items-center justify-center gap-2 whitespace-nowrap text-[0.9rem] tracking-[-0.01em]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/mark-gold.png" alt="" width={20} height={20} className="h-5 w-5" />
            <span>
              Softmond<span className="text-[#9A9184] max-[359px]:hidden"> Weddings</span>
            </span>
          </p>
          <span className="relative z-10 text-[0.75rem] text-[#9A9184]">Live demo</span>
        </div>
      )}
      {children}

      {demo && (
        <div data-demo-pill data-place="demo-pill" className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-[3.6rem] max-[359px]:bottom-[4.25rem] max-[359px]:px-3 sm:bottom-5">
          {/* sits between the music button (bottom left) and back-to-top (bottom right); on the narrowest phones it rides just above them */}
          <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-gold/50 bg-ivory/95 py-1 pl-1.5 pr-1 shadow-soft backdrop-blur sm:gap-1.5 sm:py-1.5 sm:pl-2 sm:pr-1.5">
            <div className="flex items-center gap-1" role="radiogroup" aria-label="Colour">
              {theme.colors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={c.id === current.id}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => pick(c.id)}
                  className={`h-6 w-6 rounded-full border-2 transition sm:h-7 sm:w-7 ${c.id === current.id ? "scale-110 border-maroon" : "border-transparent hover:scale-105"}`}
                  style={{ background: `linear-gradient(135deg, ${hex(c.palette.paper)} 0 48%, ${hex(c.palette.primary)} 52% 100%)` }}
                />
              ))}
            </div>
            <a
              href={whatsappOrderUrl(WHATSAPP_TEMPLATE(`${theme.name}, ${current.name}`))}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Ask for ${theme.name} in ${current.name} on WhatsApp`}
              title="Ask on WhatsApp"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white sm:h-9 sm:w-9 shadow-[inset_0_1px_0_rgb(255_255_255/.45),0_6px_14px_-8px_rgb(37_211_102/.8)] transition hover:brightness-105 active:scale-95"
            >
              <WhatsAppIcon className="h-4 w-4 sm:h-[1.15rem] sm:w-[1.15rem]" />
            </a>
            <Link
              href={`/order/?theme=${theme.id}&color=${current.id}`}
              className="whitespace-nowrap rounded-full bg-maroon px-2.5 py-2 font-display text-[0.66rem] uppercase tracking-[0.1em] text-ivory transition hover:bg-maroon-deep sm:px-3 sm:py-2.5 sm:text-[0.68rem]"
            >
              Order<span className="max-sm:hidden"> this</span> →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
