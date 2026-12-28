"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Off } from "@/components/Price";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { WHATSAPP_TEMPLATE } from "@/lib/order";
import { BUSINESS, inr, OFF, whatsappOrderUrl } from "@/lib/site";
import { hex, type Theme, type ThemeColor } from "@/lib/themes";

const swatch = (c: ThemeColor) => `linear-gradient(135deg, ${hex(c.palette.paper)} 0 48%, ${hex(c.palette.primary)} 52% 100%)`;

/**
 * Demo pages only: the bar at the bottom of the screen, there from the first paint and above the opening animation.
 * What it costs, WhatsApp (first choice) and the order form, all with this design and the colour on screen filled in.
 * "Colours" opens a small row of swatches above the bar. It is always dark, like the row on top, so it reads as
 * Softmond's shop around the invitation, not as part of the invitation.
 */
export default function DemoBar({ theme, color, onPick }: { theme: Theme; color: ThemeColor; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // a tap elsewhere or Escape puts the colours away
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const btn = "inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition active:scale-[.98] [@media(max-height:480px)]:h-10";
  return (
    <div
      ref={box}
      data-demo-foot
      data-place="demo-bar"
      data-design={theme.id}
      data-design-color={color.id}
      className="fixed inset-x-0 bottom-0 z-[115] h-[var(--demo-foot)] border-t border-white/10 bg-[#0C0B0A] pb-[env(safe-area-inset-bottom)] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] font-display text-[#ECE4D6]"
    >
      {open && (
        <div id="demo-colours" className="absolute bottom-full left-1/2 mb-2.5 flex -translate-x-1/2 flex-col items-center gap-2 rounded-2xl border border-white/15 bg-[#171512] px-4 py-3 shadow-[0_18px_40px_-14px_rgba(0,0,0,.7)]">
          <div className="flex items-center gap-2.5" role="radiogroup" aria-label="Colour">
            {theme.colors.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={c.id === color.id}
                aria-label={c.name}
                title={c.name}
                onClick={() => onPick(c.id)}
                className={`h-11 w-11 rounded-full border-2 transition ${c.id === color.id ? "border-[#F1A532] ring-2 ring-[#F1A532]/35" : "border-white/25 hover:border-white/60"}`}
                style={{ background: swatch(c) }}
              />
            ))}
          </div>
          <p className="whitespace-nowrap text-[0.85rem] text-[#C9C0B1]" aria-live="polite">{color.name}</p>
        </div>
      )}

      <div className="mx-auto flex h-full max-w-[34rem] flex-col justify-center gap-1.5 md:max-w-6xl md:flex-row md:items-center md:justify-between md:gap-5 [@media(max-height:480px)]:max-w-none [@media(max-height:480px)]:flex-row [@media(max-height:480px)]:items-center [@media(max-height:480px)]:justify-between">
        <div className="flex items-center justify-between gap-3 md:gap-6">
          <p className="whitespace-nowrap leading-none md:flex md:items-baseline md:gap-3">
            <span className="block text-[0.8rem] text-[#C9C0B1] md:text-[1.05rem] [@media(max-height:480px)]:hidden">Aapke naam ke saath</span>
            <span className="mt-1 flex items-center gap-2 text-[1.12rem] md:mt-0 md:text-[1.2rem]">
              <b className="font-medium text-[#F1C98A]">{inr(BUSINESS.priceSite)}</b>
              {OFF > 0 && <s className="text-[0.92rem] text-[#9A9184]"><span className="sr-only">was </span>{inr(BUSINESS.priceWas)}</s>}
              <Off className="text-[0.76rem]" />
            </span>
          </p>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="demo-colours"
            className="-my-1 flex min-h-[2.5rem] items-center gap-2 rounded-full px-1.5 text-[0.88rem] text-[#C9C0B1] transition hover:text-[#ECE4D6]"
          >
            <span aria-hidden="true" className="flex -space-x-1.5">
              {theme.colors.slice(0, 3).map((c) => (
                <span key={c.id} className="h-[1.05rem] w-[1.05rem] rounded-full border border-[#0C0B0A]" style={{ background: swatch(c) }} />
              ))}
            </span>
            Colours
          </button>
        </div>
        <div className="flex gap-2 md:gap-3">
          <a
            href={whatsappOrderUrl(WHATSAPP_TEMPLATE(`${theme.name}, ${color.name}`))}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} flex-1 bg-[#25D366] px-3 text-[0.95rem] tracking-[-0.01em] text-[#062a12] hover:brightness-105 max-[374px]:text-[0.88rem] md:px-6 md:text-[1rem]`}
          >
            <WhatsAppIcon className="h-[1.15rem] w-[1.15rem] shrink-0" />
            Order on WhatsApp
          </a>
          <Link
            href={`/order/?theme=${theme.id}&color=${color.id}`}
            className={`${btn} shrink-0 border border-[#F1A532]/70 px-4 text-[0.95rem] tracking-[-0.01em] text-[#F6D9A8] hover:bg-[#F1A532]/10 max-[374px]:px-3 max-[374px]:text-[0.88rem] md:px-6 md:text-[1rem]`}
          >
            Order now
          </Link>
        </div>
      </div>
    </div>
  );
}
