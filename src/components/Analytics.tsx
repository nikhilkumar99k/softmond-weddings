"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { GA_ID } from "@/lib/site";
import { track } from "@/lib/track";

/**
 * Google Analytics 4. The tag itself loads in the page head (app/layout.tsx). Page views are counted by GA
 * (including moves between pages); on top of that this sends the moments that matter to the business.
 *
 * Clicks (with `place`: which part of the page, from the nearest data-place, e.g. hero, top-designs, sticky-bar):
 *   order_click      – any "Order" / "Choose" link to the order form
 *   demo_open        – a live demo opened (with the design's name)
 *   whatsapp_click   – the WhatsApp chat / share buttons
 *   instagram_click  – the Instagram links
 *   call_click       – a phone number tapped
 * How far a visit went (once per page):
 *   stayed_10s, stayed_30s – that long with the page on screen
 *   scroll_25, scroll_50   – a quarter / half of the page scrolled (GA's own "scroll" only fires at 90%)
 *   saw_designs            – designs came on screen (the top strip, Selected designs or the collection)
 *   saw_pricing            – the pricing section came on screen
 * The order form adds form_step_1_design … form_step_6_payment, payment_opened, payment_closed, payment_failed
 * and purchase (see components/order/OrderForm.tsx).
 * Nothing is sent from local development.
 */

type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    gtag?: Gtag;
  }
}

function eventFor(href: string): [string, Record<string, string>] | null {
  let url: URL;
  try {
    url = new URL(href, location.href);
  } catch {
    return null;
  }
  if (url.protocol === "tel:") return ["call_click", {}];
  if (url.hostname.endsWith("wa.me") || url.hostname.includes("whatsapp.com")) return ["whatsapp_click", {}];
  if (url.hostname.includes("instagram.com")) return ["instagram_click", {}];
  if (url.origin !== location.origin) return null;
  if (url.pathname.startsWith("/order")) return ["order_click", { design: url.searchParams.get("theme") ?? "" }];
  const demo = url.pathname.match(/^\/demo\/([^/]+)/);
  if (demo && !location.pathname.startsWith(`/demo/${demo[1]}`)) return ["demo_open", { design: demo[1], color: url.searchParams.get("color") ?? "" }];
  return null;
}

export default function Analytics() {
  const on = !!GA_ID && process.env.NODE_ENV === "production";
  const path = usePathname();

  // clicks on the links that matter
  useEffect(() => {
    if (!on) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const ev = eventFor(a.getAttribute("href") ?? "");
      if (!ev) return;
      const place = a.closest("[data-place]")?.getAttribute("data-place");
      track(ev[0], place ? { ...ev[1], place } : ev[1]);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [on]);

  // how far this page's visit goes: time on screen, depth, and which sections were seen — each sent once per page
  useEffect(() => {
    if (!on) return;
    const sent = new Set<string>();
    const once = (name: string) => {
      if (sent.has(name)) return;
      sent.add(name);
      track(name);
    };

    let seconds = 0;
    const clock = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      seconds += 1;
      if (seconds === 10) once("stayed_10s");
      if (seconds === 30) {
        once("stayed_30s");
        window.clearInterval(clock);
      }
    }, 1000);

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const room = document.documentElement.scrollHeight - innerHeight;
        if (room <= 0) return;
        const p = scrollY / room;
        if (p >= 0.25) once("scroll_25");
        if (p >= 0.5) once("scroll_50");
      });
    };
    addEventListener("scroll", onScroll, { passive: true });

    // a section counts as seen once it reaches the upper 60% of the screen
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          once((e.target as HTMLElement).dataset.trackView!);
          io.unobserve(e.target);
        }),
      { rootMargin: "0px 0px -40% 0px" },
    );
    document.querySelectorAll<HTMLElement>("[data-track-view]").forEach((el) => io.observe(el));

    return () => {
      window.clearInterval(clock);
      cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [on, path]);

  return null;
}
