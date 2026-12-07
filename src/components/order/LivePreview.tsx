"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Invitation from "@/components/Invitation";
import { previewWedding } from "@/data/preview";
import { emptyOrder, type Order } from "@/lib/order";

/** what the order form sends into the preview frame */
export type PreviewMessage = { type: "softmond:order"; order: Order; focus?: string };

/**
 * Runs inside the order form's phone. The form posts the order on every change, and the section
 * the customer is filling in (names, events, family…) scrolls into view, so they see each word land.
 */
export default function LivePreview() {
  const [order, setOrder] = useState<Order | null>(null);
  const [focus, setFocus] = useState<{ id: string; n: number }>({ id: "", n: 0 });
  const seen = useRef(0);

  useEffect(() => {
    // a saved draft first (opened on its own), then live updates from the form
    try {
      const saved = localStorage.getItem("softmond-order-v1");
      if (saved) setOrder({ ...emptyOrder(), ...JSON.parse(saved) });
    } catch {}
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const m = e.data as PreviewMessage;
      if (m?.type !== "softmond:order") return;
      setOrder(m.order);
      if (m.focus) setFocus((f) => (f.id === m.focus ? f : { id: m.focus!, n: f.n + 1 }));
    };
    window.addEventListener("message", onMessage);
    window.parent?.postMessage({ type: "softmond:ready" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const wedding = useMemo(() => previewWedding(order ?? emptyOrder()), [order]);

  // bring the part being filled in into view (if typing re-renders the page first, it simply tries again)
  useEffect(() => {
    if (!focus.id || focus.n === seen.current) return;
    const t = window.setTimeout(() => {
      seen.current = focus.n;
      if (focus.id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
      else document.getElementById(focus.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(t);
  }, [focus, wedding]);

  return <Invitation key={`${wedding.theme}-${wedding.color}-${wedding.second ?? "hi"}`} wedding={wedding} />;
}
