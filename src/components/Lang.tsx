"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toPunjabiNode } from "@/lib/punjabi";

export type Lang = "en" | "hi";

/**
 * The invitation's second language: Hindi (default), Punjabi (Gurmukhi), or none (English only).
 * Internally the switch is still "en" / "hi"; for Punjabi the "hi" side is shown in Punjabi.
 */
export type Second = "hi" | "pa" | null;
export const SecondLang = createContext<Second>("hi");

/** Bilingual text. Both are rendered; CSS shows the active language (instant switch, no flicker). */
export function T({ en, hi, block = false }: { en: ReactNode; hi: ReactNode; block?: boolean }) {
  const second = useContext(SecondLang);
  const Tag = block ? "div" : "span";
  const alt = hi === "" || hi == null || second === null ? en : second === "pa" ? toPunjabiNode(hi) : hi;
  return (
    <>
      <Tag className="lang-en">{en}</Tag>
      <Tag className="lang-hi" lang={second === "pa" ? "pa" : second === null ? "en" : "hi"}>
        {alt}
      </Tag>
    </>
  );
}

function setLang(l: Lang) {
  document.documentElement.lang = l;
  try {
    localStorage.setItem("lang", l);
  } catch {
    /* storage blocked — still switches for this visit */
  }
  window.dispatchEvent(new CustomEvent("langchange", { detail: l }));
}

/** EN | हिंदी (or EN | ਪੰਜਾਬੀ) switch — English by default; hidden on English-only invitations. */
export function LangToggle({ className = "" }: { className?: string }) {
  const second = useContext(SecondLang);
  const [lang, setState] = useState<Lang>("en");

  useEffect(() => {
    setState(document.documentElement.lang === "hi" ? "hi" : "en");
    const on = (e: Event) => setState((e as CustomEvent<Lang>).detail);
    window.addEventListener("langchange", on);
    return () => window.removeEventListener("langchange", on);
  }, []);

  if (second === null) return null;

  const opt = (l: Lang, label: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={lang === l}
      onClick={() => setLang(l)}
      className={`relative z-10 min-w-[3.1rem] rounded-full px-3 py-1.5 transition-colors duration-300 ${
        lang === l ? "text-ivory" : "text-maroon hover:text-maroon-deep"
      } ${l === "hi" ? "font-deva text-[0.85rem]" : "font-display text-[0.72rem] tracking-[0.14em]"}`}
    >
      {label}
    </button>
  );

  return (
    <div
      role="radiogroup"
      aria-label={second === "pa" ? "Language / ਭਾਸ਼ਾ" : "Language / भाषा"}
      className={`relative inline-flex items-center rounded-full border border-gold/60 bg-ivory/95 p-1 shadow-[0_2px_10px_-4px_rgba(86,20,32,.3)] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full bg-maroon shadow-soft transition-transform duration-300 ease-out ${
          lang === "hi" ? "translate-x-full" : "translate-x-0"
        }`}
      />
      {opt("en", "EN")}
      {opt("hi", second === "pa" ? "ਪੰਜਾਬੀ" : "हिंदी")}
    </div>
  );
}
