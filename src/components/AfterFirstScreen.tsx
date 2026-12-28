"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useDemo } from "./WeddingContext";

/**
 * Falling petals, glitter, fireflies: everything that drifts over the whole page. On a couple's invitation it is there
 * from the start. On demos the first screen stays still (it has to be read, not watched), so it appears once the visitor
 * scrolls on, or has played the opening.
 */
export default function AfterFirstScreen({ children }: { children: ReactNode }) {
  const demo = useDemo();
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!demo) return;
    const root = document.documentElement;
    const check = () => setOn(root.dataset.framed !== undefined || root.dataset.replayed !== undefined || window.scrollY > window.innerHeight * 0.75);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("invite-opening", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("invite-opening", check);
    };
  }, [demo]);
  if (!demo) return <>{children}</>;
  return on ? <>{children}</> : null;
}
