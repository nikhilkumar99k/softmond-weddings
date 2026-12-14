"use client";

import Script from "next/script";
import { useEffect } from "react";
import { GA_ID } from "@/lib/site";

/**
 * Google Analytics 4. Page views are counted by GA itself (including moves between pages);
 * on top of that, the clicks that matter to the business are sent as events:
 *   order_click      – any "Order" / "Choose" link to the order form
 *   demo_open        – a live demo opened (with the design's name)
 *   whatsapp_click   – the WhatsApp chat / share buttons
 *   instagram_click  – the Instagram links
 *   call_click       – a phone number tapped
 * Nothing is loaded when GA_ID is empty, and nothing is sent from local development.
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
  if (url.hostname.endsWith("wa.me") || url.hostname.includes("whatsapp.com")) return ["whatsapp_click", { page: location.pathname }];
  if (url.hostname.includes("instagram.com")) return ["instagram_click", { page: location.pathname }];
  if (url.origin !== location.origin) return null;
  if (url.pathname.startsWith("/order")) return ["order_click", { design: url.searchParams.get("theme") ?? "", page: location.pathname }];
  const demo = url.pathname.match(/^\/demo\/([^/]+)/);
  if (demo && !location.pathname.startsWith(`/demo/${demo[1]}`)) return ["demo_open", { design: demo[1], color: url.searchParams.get("color") ?? "" }];
  return null;
}

export default function Analytics() {
  const on = !!GA_ID && process.env.NODE_ENV === "production";

  useEffect(() => {
    if (!on) return;
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a) return;
      const ev = eventFor(a.getAttribute("href") ?? "");
      if (ev) window.gtag?.("event", ev[0], ev[1]);
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, [on]);

  if (!on) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
      </Script>
    </>
  );
}
