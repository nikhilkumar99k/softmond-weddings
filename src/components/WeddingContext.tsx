"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Wedding } from "@/lib/types";
import { SecondLang } from "./Lang";
import { themeById, themes } from "@/lib/themes";
import type { ArtName } from "./Art";

const Ctx = createContext<Wedding | null>(null);

export function WeddingProvider({ wedding, children }: { wedding: Wedding; children: ReactNode }) {
  const second = wedding.second === undefined ? "hi" : wedding.second;
  // English-only invitations ignore a language picked on another invitation
  useEffect(() => {
    if (second === null) document.documentElement.lang = "en";
  }, [second]);
  return (
    <Ctx.Provider value={wedding}>
      <SecondLang.Provider value={second}>{children}</SecondLang.Provider>
    </Ctx.Provider>
  );
}

/** The couple whose invitation is being shown. */
export function useWedding() {
  const w = useContext(Ctx);
  if (!w) throw new Error("useWedding must be used inside WeddingProvider");
  return w;
}

/** The couple's theme (artwork + colours). */
export function useTheme() {
  return themeById(useWedding().theme) ?? themes[0];
}

/** A shared artwork, or the theme's own version of it (Rose Velvet repaints pink roses red). */
export function useArt() {
  const swap = useTheme().art.swap;
  return (name: ArtName): ArtName => swap?.[name] ?? name;
}

/**
 * The guest's name from the link (?to=Sharma%20Ji), so each guest can get a personal invitation.
 * Read after the page loads (the pages are static), trimmed and kept short.
 */
export function useGuest() {
  const [guest, setGuest] = useState<string | null>(null);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("to");
    const clean = raw?.replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 40);
    if (clean) setGuest(clean);
  }, []);
  return guest;
}
