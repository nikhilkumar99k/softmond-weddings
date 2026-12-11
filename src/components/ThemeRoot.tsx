"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { colorOf, flowersOf, hex, petalOf, themeById, themes, themeVars } from "@/lib/themes";

/**
 * Applies a theme's colour option to everything inside (the invitation, its gate and floating buttons).
 * On demo pages it also shows colour swatches (and reads/writes ?color=) so visitors can try every option.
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
    <div data-theme={theme.id} data-skin={theme.art.layout.skin} data-color={current.id} data-dark={current.dark || undefined} data-flowers={flowersOf(theme).join(",")} data-petal={petalOf(theme)} className="theme-root min-h-screen" style={{ ...themeVars(current), "--flower": `url("/art/${flowersOf(theme)[0]}.webp")` } as CSSProperties}>
      {children}

      {demo && (
        <div data-demo-pill className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-[3.6rem] sm:bottom-5">
          <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-gold/50 bg-ivory/95 py-1.5 pl-2 pr-1.5 shadow-soft backdrop-blur">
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
                  className={`h-7 w-7 rounded-full border-2 transition ${c.id === current.id ? "scale-110 border-maroon" : "border-transparent hover:scale-105"}`}
                  style={{ background: `linear-gradient(135deg, ${hex(c.palette.paper)} 0 48%, ${hex(c.palette.primary)} 52% 100%)` }}
                />
              ))}
            </div>
            <Link
              href={`/order?theme=${theme.id}&color=${current.id}`}
              className="whitespace-nowrap rounded-full bg-maroon px-3 py-2.5 font-display text-[0.66rem] uppercase tracking-[0.1em] text-ivory transition hover:bg-maroon-deep sm:text-[0.68rem]"
            >
              Order this →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
