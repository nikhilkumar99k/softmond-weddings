"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { BUSINESS, GA_ID } from "@/lib/site";
import { rememberSource } from "@/lib/source";
import { demoTheme, track } from "@/lib/track";

/**
 * Google Analytics 4, on Softmond's own pages (never on a couple's invitation, see lib/track.ts). The tag itself loads in
 * the page head (app/layout.tsx). Page views are counted by GA (including moves between pages); on top of that this sends
 * the moments that matter to the business. Every event has `page` and `page_type` (home, demo, order, ad_landing…).
 *
 * Clicks, each with `theme`, `color` and `button_location` (which part of the page, from the nearest data-place, e.g. hero,
 * designs, sticky-bar, demo-bar). `design` and `place` are the same two under their older names, for reports that use them:
 *   order_click      – any "Order" / "Choose" link to the order form
 *   demo_open        – a live demo opened: entry "click" from our pages, entry "landing" straight from an ad or a shared link
 *   whatsapp_click   – a WhatsApp chat with Softmond
 *   call_click       – Softmond's number tapped
 *   instagram_click  – the Instagram links
 *   demo_link_click  – a phone number or a share button inside a demo's made-up invitation (kind: call, whatsapp).
 *                      Until December 2026 these were counted as call_click and whatsapp_click.
 * How far a visit went (once per page):
 *   stayed_10s, stayed_30s – that long with the page on screen
 *   scroll_25, scroll_50   – a quarter / half of the page scrolled (GA's own "scroll" only fires at 90%)
 *   saw_designs            – the designs came on screen
 *   saw_pricing            – the pricing section came on screen
 * The order form adds form_step_1_design and the steps after it, begin_checkout and payment_opened (with the payment window),
 * payment_closed, payment_failed and purchase (see components/order/OrderForm.tsx).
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
  if (url.protocol === "tel:") return url.pathname.replace(/\D/g, "") === BUSINESS.whatsapp ? ["call_click", {}] : ["demo_link_click", { kind: "call" }];
  if (url.hostname.endsWith("wa.me") || url.hostname.includes("whatsapp.com")) return url.pathname.includes(BUSINESS.whatsapp) ? ["whatsapp_click", {}] : ["demo_link_click", { kind: "whatsapp" }];
  if (url.hostname.includes("instagram.com")) return ["instagram_click", {}];
  if (url.origin !== location.origin) return null;
  if (url.pathname.startsWith("/order")) return ["order_click", { theme: url.searchParams.get("theme") ?? "", color: url.searchParams.get("color") ?? "" }];
  const demo = demoTheme(url.pathname);
  if (demo && demo !== demoTheme(location.pathname)) return ["demo_open", { theme: demo, color: url.searchParams.get("color") ?? "", entry: "click" }];
  return null;
}

/** what every click says about itself: which design, in which colour, from which part of the page */
function details(a: Element, own: Record<string, string>) {
  const card = a.closest<HTMLElement>("[data-design]");
  const place = a.closest<HTMLElement>("[data-place]")?.dataset.place ?? (location.pathname.startsWith("/demo/") ? "invitation" : "page");
  const theme = own.theme || card?.dataset.design || demoTheme(location.pathname);
  const color = own.color || card?.dataset.designColor || "";
  return { ...own, ...(theme && { theme, design: theme }), ...(color && { color }), button_location: place, place };
}

/** the first page of this visit's document has been looked at (not repeated when moving between pages) */
let arrived = false;

export default function Analytics() {
  const on = !!GA_ID && process.env.NODE_ENV === "production";
  const path = usePathname();

  // which ad or site brought them here, kept for the order
  useEffect(rememberSource, []);

  // clicks on the links that matter
  useEffect(() => {
    if (!on) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const ev = eventFor(a.getAttribute("href") ?? "");
      if (!ev) return;
      track(ev[0], details(a, ev[1]));
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [on]);

  // someone who arrives straight on a demo (an ad, a shared link) opened it too; a reload or Back is not a new arrival
  useEffect(() => {
    if (!on || arrived) return;
    arrived = true;
    const theme = demoTheme(location.pathname);
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (!theme || (nav && nav.type !== "navigate") || document.referrer.startsWith(location.origin)) return;
    track("demo_open", { theme, design: theme, color: new URLSearchParams(location.search).get("color") ?? "", entry: "landing", button_location: "landing", place: "landing" });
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
