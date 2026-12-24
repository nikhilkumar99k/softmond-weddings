"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Swipeable, snap-scrolling row on phones/tablets that becomes a plain grid on larger screens.
 * Native scroll-snap = buttery swipes; chips or dots show where you are and jump on tap.
 *
 *  grid="sm" → 3-column grid from 640px     grid="lg" → 3-column grid from 1024px
 */
const LAYOUT = {
  sm: {
    track: "sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0",
    item: "w-[80%] sm:w-auto",
    nav: "sm:hidden",
  },
  lg: {
    // up to 3 per row on desktop, centred when a couple has fewer events
    track: "lg:mx-0 lg:flex-wrap lg:justify-center lg:gap-8 lg:overflow-visible lg:px-0 lg:pb-0",
    item: "w-[86%] sm:w-[62%] md:w-[46%] lg:w-[calc((100%-4rem)/3)]",
    nav: "lg:hidden",
  },
} as const;

export default function Slider({
  children,
  grid,
  labels,
  ariaLabel,
}: {
  children: ReactNode;
  grid: keyof typeof LAYOUT;
  /** optional chip labels (e.g. dates) shown above the slider instead of dots */
  labels?: ReactNode[];
  ariaLabel: string;
}) {
  const items = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const L = LAYOUT[grid];

  const onScroll = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const child = c as HTMLElement;
      const d = Math.abs(child.offsetLeft + child.offsetWidth / 2 - mid);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setActive(best);
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const handler = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(onScroll);
    };
    el.addEventListener("scroll", handler, { passive: true });
    return () => {
      el.removeEventListener("scroll", handler);
      cancelAnimationFrame(raf);
    };
  }, [onScroll]);

  const go = (i: number) => {
    const el = track.current;
    const child = el?.children[i] as HTMLElement | undefined;
    if (!el || !child) return;
    el.scrollTo({ left: child.offsetLeft - (el.clientWidth - child.offsetWidth) / 2, behavior: "smooth" });
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={ariaLabel}>
      {labels && (
        <div className={`mb-6 flex flex-wrap justify-center gap-1.5 sm:gap-2 ${L.nav}`} role="tablist" aria-label={ariaLabel}>
          {labels.map((l, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={active === i}
              onClick={() => go(i)}
              className={`whitespace-nowrap rounded-full border px-3 py-2 font-display text-[0.66rem] uppercase tracking-[0.1em] transition-all duration-300 sm:px-4 sm:text-[0.7rem] sm:tracking-[0.14em] ${
                active === i ? "border-maroon bg-maroon text-ivory shadow-soft" : "border-gold/50 bg-ivory/80 text-maroon"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      )}

      <div
        ref={track}
        className={`-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-[7vw] pb-6 pt-2 [scrollbar-width:none] sm:-mx-6 [&::-webkit-scrollbar]:hidden ${L.track}`}
      >
        {items.map((child, i) => (
          <div
            key={i}
            className={`shrink-0 snap-center transition-[opacity,transform] duration-500 ${L.item}`}
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${items.length}`}
          >
            {child}
          </div>
        ))}
      </div>

      {!labels && (
        <div className={`mt-1 flex justify-center gap-2 ${L.nav}`}>
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to card ${i + 1}`}
              onClick={() => go(i)}
              className="flex h-8 items-center px-1"
            >
              <span className={`block h-2 rounded-full transition-all duration-300 ${active === i ? "w-6 bg-maroon" : "w-2 bg-gold/50"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
