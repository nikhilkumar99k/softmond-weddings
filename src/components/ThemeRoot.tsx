"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { colorOf, flowersOf, petalOf, themeById, themes, themeVars } from "@/lib/themes";
import DemoBar from "@/components/DemoBar";
import { TrustLine } from "@/components/site/Trust";

const ColorCtx = createContext("");
/** the colour option on screen (on demos the visitor can change it) */
export const useColorId = () => useContext(ColorCtx);

/**
 * Applies a theme's colour option to everything inside (the invitation, its gate and floating buttons).
 * On demo pages it also adds two Softmond bars that are there from the first paint, above everything (even the opening):
 * a line on top that says this is a demo, and a bar at the bottom (DemoBar) with the price, WhatsApp, Order and the colours
 * (which read and write ?color=). Their heights are --demo-bar and --demo-foot (globals.css); the invitation's own bar, its
 * opening and its floating buttons keep clear of both. Neither exists on real invitations, so couples' pages never change,
 * and both are 0 and hidden when the demo plays inside a frame (the home page's phone).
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
    <div data-theme={theme.id} data-skin={theme.art.layout.skin} data-color={current.id} data-dark={current.dark || undefined} data-flowers={flowersOf(theme).join(",")} data-petal={petalOf(theme)} data-demo={demo || undefined} className={`theme-root min-h-screen ${demo ? "pb-[var(--demo-foot)] pt-[var(--demo-bar)]" : ""}`} style={{ ...themeVars(current), "--flower": `url("/art/${flowersOf(theme)[0]}.webp")` } as CSSProperties}>
      {demo && (
        <div data-demo-bar className="fixed inset-x-0 top-0 z-[115] flex h-[var(--demo-bar)] items-center gap-2.5 border-b border-white/10 bg-[#0C0B0A] pl-[max(0.6rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] font-display text-[#ECE4D6] sm:px-5">
          <Link
            href="/"
            prefetch={false} // no fetching the home page's fonts and styles in the background of every demo
            aria-label="Back to the Softmond Weddings home page"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] transition hover:bg-white/[0.13] active:scale-95 sm:w-auto sm:gap-1.5 sm:pl-2.5 sm:pr-3.5"
          >
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            <span className="text-[0.82rem] max-sm:hidden">Back</span>
          </Link>
          <p className="min-w-0 flex-1 text-[0.84rem] leading-[1.25] max-[374px]:text-[0.78rem] sm:text-center sm:text-[0.95rem]">
            <b className="font-medium text-[#F1C98A]">Yeh ek demo hai.</b> <span className="max-sm:block">Aisi invitation apne naam se banwayein.</span>
          </p>
          {/* on phones the music button sits here (globals.css), so it is never over the names or the date */}
          <p className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[0.9rem] tracking-[-0.01em] max-sm:w-9">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/site/mark-gold.png" alt="Softmond Weddings" width={24} height={24} loading="lazy" className="h-6 w-6 max-sm:hidden" />
            <span aria-hidden="true" className="max-sm:hidden">
              Softmond<span className="text-[#9A9184]"> Weddings</span>
            </span>
          </p>
        </div>
      )}
      <ColorCtx.Provider value={current.id}>{children}</ColorCtx.Provider>

      {/* after the invitation has ended: what an order comes with */}
      {demo && (
        <div data-demo-only className="bg-[#0C0B0A] px-5 py-6 font-display max-sm:pr-20">
          <TrustLine className="mx-auto max-w-[34rem] text-[0.9rem] sm:justify-center text-[#C9C0B1] md:max-w-none" />
        </div>
      )}
      {demo && <DemoBar theme={theme} color={current} onPick={pick} />}
    </div>
  );
}
