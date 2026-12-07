"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus } from "lucide-react";
import React, { useEffect, useId, useRef, useState } from "react";
import { downloadIcs, googleCalendarUrl, type CalendarInput } from "@/lib/calendar";
import { celebrateFrom } from "./Celebration";

export default function AddToCalendar({
  items,
  label = "Add to Calendar",
  variant = "outline",
  filename = "wedding.ics",
  block = false,
  compact = false,
  dropUp = false,
  onPick = celebrateFrom,
}: {
  items: CalendarInput[];
  label?: React.ReactNode;
  variant?: "outline" | "primary";
  filename?: string;
  /** stretch the button to its container's width */
  block?: boolean;
  /** tighter padding for small cards */
  compact?: boolean;
  /** open the menu above the button (for cards inside sliders) */
  dropUp?: boolean;
  /** called after a calendar is chosen — by default a small flower bloom from the button */
  onPick?: (el: Element | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const picked = () => {
    setOpen(false);
    onPick?.(btn.current);
  };

  const itemCls = "block w-full px-4 py-2.5 text-left font-serif text-base text-ink transition-colors hover:bg-champagne/70 focus:bg-champagne/70 focus:outline-none";

  return (
    <div ref={ref} className={`relative ${block ? "block" : "inline-block"}`}>
      <button
        ref={btn}
        type="button"
        className={`${variant === "primary" ? "btn-primary" : "btn-outline"} ${block ? "w-full" : ""} ${compact ? "!gap-1.5 !px-2 !py-2.5 !text-[0.72rem] !tracking-[0.1em]" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        <CalendarPlus className="h-4 w-4" aria-hidden="true" />
        {label}
      </button>
      <AnimatePresence>
        {open && (
          // positioning wrapper (static transform) + animated menu (its own transform) — keeps the menu centred
          <div className={`absolute left-1/2 z-30 w-56 -translate-x-1/2 ${dropUp ? "bottom-full mb-2" : "top-full mt-2"}`}>
            <motion.div
              id={menuId}
              role="menu"
              initial={{ opacity: 0, y: dropUp ? 6 : -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: dropUp ? 6 : -6, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden rounded-xl border border-gold/40 bg-ivory py-1 shadow-card"
            >
              {items.length === 1 ? (
                <a role="menuitem" className={itemCls} href={googleCalendarUrl(items[0])} target="_blank" rel="noopener noreferrer" onClick={picked}>
                  Google Calendar
                </a>
              ) : (
                items.map((it) => (
                  <a key={it.id} role="menuitem" className={itemCls} href={googleCalendarUrl(it)} target="_blank" rel="noopener noreferrer" onClick={picked}>
                    Google · {it.title.split(" — ")[0]}
                  </a>
                ))
              )}
              <button
                role="menuitem"
                type="button"
                className={itemCls}
                onClick={() => {
                  downloadIcs(items, filename);
                  picked();
                }}
              >
                Apple Calendar (iPhone)
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
