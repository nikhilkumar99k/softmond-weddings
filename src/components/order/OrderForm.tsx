"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Download, Eye, Loader2, Pencil, ShieldCheck, X } from "lucide-react";
import Price, { Off } from "../Price";
import InstagramIcon from "../InstagramIcon";
import IPhone from "../site/IPhone";
import { TrustLine } from "../site/Trust";
import type { PreviewMessage } from "./LivePreview";
import { Card, Field, missing, Pills, PrivateChat, Text, type SetOrder } from "./fields";
import { DetailsForm, mailBody, pdfName, today, type Extra } from "./Details";
import { BUSINESS, inr, ORDER_ENDPOINT } from "@/lib/site";
import { orderSource } from "@/lib/source";
import { track, trackOnce } from "@/lib/track";
import { downloadOrderPdf, makeOrderPdf } from "@/lib/pdf";
import { colorOf, hex, themes, themeById } from "@/lib/themes";
import type { ThemeId } from "@/lib/types";
import { amount, coupleNames, emptyEvent, emptyOrder, faithDefaults, longDate, mainEvent, nameMainEvent, newOrderId, orderAsk, orderPdfHtml, orderWhatsapp, paidOnline, weddingDate, type Order } from "@/lib/order";

/**
 * The order form, in two steps: 1. names, WhatsApp number, wedding date and design · 2. check and pay.
 * Everything else the invitation needs is asked for once the order is paid (Details.tsx), on the page or on WhatsApp.
 */

/** the order being filled in, saved on this device as they type */
const STORE = "softmond-order-v1";
/** the last paid order, kept on this device until its details are sent */
const PLACED = "softmond-placed-v1";
type PlacedOrder = { order: Order; emailed: boolean; at: number };

/* ---------------- online payment (Razorpay Standard Checkout) ---------------- */

type RzpSuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpCheckout = { open: () => void; on: (event: "payment.failed", cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RzpCheckout;
  }
}

let checkoutScript: Promise<boolean> | null = null;
/** Razorpay's checkout.js, loaded once, when the review step opens */
const loadCheckout = () =>
  window.Razorpay
    ? Promise.resolve(true)
    : (checkoutScript ??= new Promise<boolean>((done) => {
        const el = document.createElement("script");
        el.src = "https://checkout.razorpay.com/v1/checkout.js";
        el.async = true;
        el.onload = () => done(!!window.Razorpay);
        el.onerror = () => {
          checkoutScript = null;
          el.remove();
          done(false);
        };
        document.body.appendChild(el);
      }));

type PayResult = { ok: true; razorpay: NonNullable<Order["payment"]["razorpay"]> } | { ok: false; error: string; unverified?: boolean };

/** makes the Razorpay order, opens the checkout and checks the signature; settles when paid, or when the window is closed */
async function payOnline(o: Order): Promise<PayResult> {
  if (!(await loadCheckout()) || !window.Razorpay) return { ok: false, error: "The payment window couldn't load — check your internet and try again" };
  const res = await fetch("/api/create-order/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ orderId: o.id, video: o.video }) }).catch(() => null);
  const r = ((await res?.json().catch(() => null)) ?? {}) as { ok?: boolean; key?: string; order_id?: string; amount?: number; currency?: string; error?: string };
  if (!res) return { ok: false, error: "No internet connection" };
  if (!res.ok || !r.ok || !r.order_id || !r.key) return { ok: false, error: r.error || "Could not start the payment" };
  const Checkout = window.Razorpay;
  // for analytics: what is being paid for. No names, numbers or addresses
  const value = (r.amount ?? 0) / 100;
  const sale = { value, currency: r.currency ?? "INR", theme: o.theme, design: o.theme, color: o.color, items: [{ item_id: o.video ? "website-video" : "website", item_name: o.video ? "Invitation website + video" : "Invitation website", item_variant: o.theme, price: value, quantity: 1 }] };
  return new Promise<PayResult>((resolve) => {
    let settled = false;
    let succeeded = false;
    let failure = "";
    const finish = (v: PayResult) => {
      if (settled) return;
      settled = true;
      resolve(v);
    };
    const checkout = new Checkout({
      key: r.key, // the public key id comes from the server; the secret never does
      order_id: r.order_id,
      amount: r.amount,
      currency: r.currency,
      name: BUSINESS.name,
      description: `${themeById(o.theme)?.name ?? "Wedding"} invitation${o.video ? " + video" : ""} · ${o.id}`,
      prefill: { name: o.customer.name, email: o.customer.email, contact: o.customer.whatsapp.replace(/[^\d+]/g, "") },
      notes: { order: o.id },
      theme: { color: "#212D4A" },
      handler: async (p: RzpSuccess) => {
        succeeded = true;
        const v = (await fetch("/api/verify-payment/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(p) })
          .then((x) => x.json())
          .catch(() => null)) as { ok?: boolean } | null;
        // analytics: GA's own "purchase" event (a key event by default), sent once the payment is verified
        if (v?.ok) trackOnce(o.id, "purchase", { transaction_id: o.id, ...sale });
        if (v?.ok) finish({ ok: true, razorpay: { orderId: p.razorpay_order_id, paymentId: p.razorpay_payment_id, signature: p.razorpay_signature } });
        else finish({ ok: false, unverified: true, error: `We couldn't confirm your payment (ID ${p.razorpay_payment_id}). Please don't pay again — message us on WhatsApp with this ID` });
      },
      modal: {
        ondismiss: () => {
          if (succeeded) return;
          track("payment_closed", { theme: o.theme, design: o.theme, failed: failure ? 1 : 0 });
          finish({ ok: false, error: failure ? `The payment didn't go through: ${failure.replace(/\.$/, "")}. Tap Pay & place order to try again` : "Payment cancelled. Tap Pay & place order when you're ready" });
        },
      },
    });
    checkout.on("payment.failed", (e) => {
      failure = e.error?.description || "declined";
      track("payment_failed", { theme: o.theme, design: o.theme, reason: failure.slice(0, 90) });
    });
    trackOnce(o.id, "begin_checkout", sale); // GA's own name for it, once per order; payment_opened counts every try
    track("payment_opened", { theme: o.theme, design: o.theme, value });
    checkout.open();
  });
}

/* ---------------- step 1: names, number, date, design ---------------- */

type StepProps = { o: Order; set: SetOrder };

const thumb = (t: string, c: string) => `/themes/thumb/${t}-${c}.webp`;

/** The chosen design with its colours. All the designs open below it only when asked for. */
function DesignPicker({ o, set, onPreview }: StepProps & { onPreview?: () => void }) {
  const [browsing, setBrowsing] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const t = themeById(o.theme) ?? themes[0];
  const c = colorOf(t, o.color);
  const choose = (id: ThemeId) => {
    const n = themeById(id)!;
    set((x) => {
      x.theme = n.id;
      x.color = n.colors[0].id;
      Object.assign(x, faithDefaults(n.tags));
      nameMainEvent(x);
    });
    setBrowsing(false);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const small = "inline-flex min-h-[44px] items-center gap-1.5 font-serif text-base text-maroon underline decoration-gold/60 underline-offset-4";

  return (
    <div ref={top} className="scroll-mt-24">
      <div className="ornate-card flex items-stretch gap-4 p-3 sm:gap-6 sm:p-5">
        <Link href={`/demo/${t.id}/?color=${c.id}`} target="_blank" aria-label={`Open the ${t.name} live demo`} className="block w-[5.4rem] shrink-0 overflow-hidden rounded-xl sm:w-32">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={`${t.id}-${c.id}`} src={thumb(t.id, c.id)} alt={`${t.name} in ${c.name}`} width={360} height={480} className="aspect-[3/4] h-full w-full object-cover object-top" />
        </Link>
        <div className="min-w-0 flex-1 self-center">
          <h2 className="font-script text-[1.65rem] leading-tight text-maroon sm:text-4xl">{t.name}</h2>
          <p className="font-serif text-base leading-snug text-ink-soft">{c.name}</p>
          {t.colors.length > 1 && (
            <div className="-ml-1.5 mt-1 flex flex-wrap" role="radiogroup" aria-label="Colour">
              {t.colors.map((x) => (
                <button key={x.id} type="button" role="radio" aria-checked={x.id === c.id} aria-label={x.name} title={x.name} onClick={() => set((o2) => void (o2.color = x.id))} className="flex h-11 w-11 items-center justify-center">
                  <span className={`h-7 w-7 rounded-full border-2 transition ${x.id === c.id ? "border-maroon ring-2 ring-maroon/30 ring-offset-2 ring-offset-ivory" : "border-white/70"}`} style={{ background: `linear-gradient(135deg, ${hex(x.palette.paper)} 0 48%, ${hex(x.palette.primary)} 52% 100%)` }} />
                </button>
              ))}
            </div>
          )}
          <div className="-mb-2 flex flex-wrap gap-x-5">
            <button type="button" onClick={() => setBrowsing((b) => !b)} aria-expanded={browsing} className={small}>
              {browsing ? "Keep this one" : "Change design"}
            </button>
            {onPreview && (
              <button type="button" onClick={onPreview} className={`${small} lg:hidden`}>
                <Eye className="h-4 w-4" aria-hidden="true" /> Preview
              </button>
            )}
          </div>
        </div>
      </div>

      {browsing && (
        <div className="glass-card mt-3 rounded-2xl p-3 sm:p-5">
          <p className="mb-3 text-center font-serif text-base text-ink-soft">Tap a design to switch to it. Your answers stay.</p>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 sm:gap-3">
            {themes.map((x) => (
              <button key={x.id} type="button" onClick={() => choose(x.id)} aria-pressed={o.theme === x.id} className={`overflow-hidden rounded-xl border-2 bg-ivory text-left transition ${o.theme === x.id ? "border-maroon" : "border-gold/30 hover:border-gold"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumb(x.id, x.colors[0].id)} alt="" loading="lazy" width={360} height={480} className="aspect-[3/4] w-full object-cover object-top" />
                <span className="block px-2 py-1.5 font-serif text-[0.95rem] leading-tight text-ink">{x.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const digits = (s: string) => s.replace(/\D/g, "");

/** what the first step still needs, in the order of the boxes */
function firstGaps(o: Order) {
  const gap = missing([
    [o.groom.name, "the groom's name"],
    [o.bride.name, "the bride's name"],
    [o.customer.whatsapp, "your WhatsApp number"],
    [weddingDate(o), "the wedding date"],
  ]);
  return gap ?? (digits(o.customer.whatsapp).length < 10 ? "Please enter your 10-digit WhatsApp number." : null);
}

function Basics({ o, set, onPreview }: StepProps & { onPreview: () => void }) {
  return (
    <div className="space-y-5">
      <DesignPicker o={o} set={set} onPreview={onPreview} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-5">
        <Field label="Groom's name" required pv="home">
          <Text value={o.groom.name} onChange={(v) => set((x) => void (x.groom.name = v))} placeholder="Rohan" autoComplete="off" autoCapitalize="words" autoCorrect="off" maxLength={80} required />
        </Field>
        <Field label="Bride's name" required pv="home">
          <Text value={o.bride.name} onChange={(v) => set((x) => void (x.bride.name = v))} placeholder="Ananya" autoComplete="off" autoCapitalize="words" autoCorrect="off" maxLength={80} required />
        </Field>
        <Field label="Your WhatsApp number" required hint="We send your preview here" className="max-sm:col-span-2">
          <Text value={o.customer.whatsapp} onChange={(v) => set((x) => void (x.customer.whatsapp = v.replace(/[^\d+ ]/g, "")))} type="tel" inputMode="tel" autoComplete="tel" placeholder="98xxx xxxxx" pattern="(\D*\d){10,}\D*" maxLength={20} required />
        </Field>
        <Field label="Wedding date" required hint="You can correct it later" pv="events" className="max-sm:col-span-2">
          <Text type="date" value={weddingDate(o)} onChange={(v) => set((x) => void (x.events[mainEvent(x)].date = v))} min={today()} required />
        </Field>
      </div>
    </div>
  );
}

/* ---------------- step 2: check and pay ---------------- */

function Review({ o, set, agree, setAgree, mail, onEdit, onPreview }: StepProps & { agree: boolean; setAgree: (b: boolean) => void; mail: boolean; onEdit: () => void; onPreview: () => void }) {
  const paid = paidOnline(o);
  const t = themeById(o.theme) ?? themes[0];
  const c = colorOf(t, o.color);
  const [noEmail, setNoEmail] = useState(false);
  useEffect(() => {
    loadCheckout(); // ready before they tap Pay
  }, []);
  const small = "inline-flex min-h-[44px] items-center gap-1.5 font-serif text-base text-maroon underline decoration-gold/60 underline-offset-4";
  return (
    <div className="space-y-4">
      <div className="ornate-card flex gap-4 p-3 sm:gap-6 sm:p-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={thumb(t.id, c.id)} alt={`${t.name} in ${c.name}`} width={360} height={480} className="aspect-[3/4] w-[5.4rem] shrink-0 self-start rounded-xl object-cover object-top sm:w-32" />
        <div className="min-w-0 flex-1">
          <h2 className="break-words font-script text-[1.65rem] leading-tight text-maroon sm:text-4xl">{o.first === "groom" ? `${o.groom.name} weds ${o.bride.name}` : `${o.bride.name} weds ${o.groom.name}`}</h2>
          <dl className="mt-1 font-serif text-base leading-snug text-ink">
            {[
              ["Design", `${t.name}, ${c.name}`],
              ["Wedding date", longDate(weddingDate(o))],
              ["WhatsApp", o.customer.whatsapp],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="sr-only">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
          {!paid && (
            <div className="-mb-2 flex flex-wrap gap-x-5">
              <button type="button" onClick={onEdit} className={small}>
                <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
              </button>
              <button type="button" onClick={onPreview} className={`${small} lg:hidden`}>
                <Eye className="h-4 w-4" aria-hidden="true" /> Preview
              </button>
            </div>
          )}
        </div>
      </div>

      <Card>
        {!paid && (
          <div>
            <Pills
              value={o.video ? "v" : "s"}
              onChange={(v) => set((x) => void (x.video = v === "v"))}
              options={[
                { v: "s", label: "Website" },
                { v: "v", label: `With video, +${inr(BUSINESS.priceVideo)}` },
              ]}
            />
            {o.video && <p className="mt-2 font-serif text-base text-ink-soft">The video is a vertical recording of your invitation for WhatsApp status and Instagram.</p>}
          </div>
        )}
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div>
            <p className="font-serif text-base text-ink-soft">{paid ? "Paid" : "To pay"}</p>
            <p className="flex items-center gap-3 font-display text-3xl font-light leading-tight text-ink sm:text-4xl">
              <Price amount={amount(o)} />
              {!o.video && <Off className="text-[0.95rem]" />}
            </p>
          </div>
          <p className="flex items-center gap-1.5 font-serif text-base text-ink-soft">
            <ShieldCheck className="h-4 w-4 text-[#1E9E55]" aria-hidden="true" /> Secured by Razorpay
          </p>
        </div>
        {paid ? (
          <p role="status" className="flex items-start gap-2 rounded-xl bg-[#1E9E55]/10 px-4 py-3 font-serif text-lg text-ink">
            <Check className="mt-1 h-4 w-4 shrink-0 text-[#1E9E55]" aria-hidden="true" />
            <span>
              Payment received · ID <b className="select-all break-all font-medium">{o.payment.razorpay!.paymentId}</b>. Tap <b className="font-medium text-maroon">Place order</b> to finish.
            </span>
          </p>
        ) : null}
        <label className="flex items-start gap-3 font-serif text-base text-ink">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-[rgb(var(--c-maroon))]" />
          <span>
            I agree to the{" "}
            <Link href="/policies/" target="_blank" className="text-maroon underline underline-offset-4">
              refund, privacy &amp; terms
            </Link>
            .
          </span>
        </label>
      </Card>
      <Card>
        {noEmail ? (
          <p className="flex items-center justify-between gap-3 font-serif text-base text-ink-soft">
            Email skipped. We&apos;ll use WhatsApp.
            <button type="button" onClick={() => setNoEmail(false)} className={`${small} shrink-0 whitespace-nowrap`}>
              Add email
            </button>
          </p>
        ) : (
          <div className="flex items-start gap-2.5">
            <Field label="Email" hint={mail ? "Your confirmation and order summary come here" : undefined} className="min-w-0 flex-1">
              <Text type="email" value={o.customer.email} onChange={(v) => set((x) => void (x.customer.email = v.trim()))} autoComplete="email" />
            </Field>
            <button
              type="button"
              onClick={() => {
                set((x) => void (x.customer.email = ""));
                setNoEmail(true);
              }}
              className="btn-outline mt-[1.55rem] !min-h-[3.2rem] !px-4"
            >
              Skip
            </button>
          </div>
        )}
      </Card>
      {!paid && <p className="px-1 font-serif text-base leading-snug text-ink-soft">Pay with Google Pay, PhonePe, Paytm or any UPI app, a card or netbanking. You add the parents&apos; names, events, venues and photos after this, here or on WhatsApp.</p>}
    </div>
  );
}

/* ---------------- the live preview ---------------- */

const PREVIEW_SRC = "/preview/?skip";

/** the preview frame at a phone's width (390 px), scaled to fit the box it sits in */
function PreviewFrame({ frameRef }: { frameRef: React.RefObject<HTMLIFrameElement | null> }) {
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ s: 0.7, h: 736 });
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const s = e.contentRect.width / 390 || 0.7;
      setFit({ s, h: e.contentRect.height / s });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="absolute inset-0 overflow-hidden">
      <iframe ref={frameRef} src={PREVIEW_SRC} title="Live preview of your invitation" className="absolute left-0 top-0 origin-top-left border-0 bg-ivory" style={{ width: 390, height: fit.h, transform: `scale(${fit.s})` }} />
    </div>
  );
}

/** desktop: the customer's invitation in an iPhone beside the form, updating as they type */
function PreviewPanel({ o, frameRef }: { o: Order; frameRef: React.RefObject<HTMLIFrameElement | null> }) {
  const t = themeById(o.theme) ?? themes[0];
  const c = colorOf(t, o.color);
  return (
    <div className="sticky top-24">
      <div className="mb-4 flex items-center justify-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-60" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#25D366]" />
        </span>
        <p className="font-display text-[0.68rem] uppercase tracking-[0.22em] text-ink">Live preview</p>
        <span className="font-serif text-sm italic text-ink-soft">· updates as you type</span>
      </div>
      <div className="mx-auto" style={{ width: "min(300px, calc((100vh - 10rem) / 2.1))" }}>
        <IPhone bar={hex(c.palette.paper)} dark={c.dark} tone={c.dark ? "black" : "desert"} url="wedding-invitation.softmond.com">
          <PreviewFrame frameRef={frameRef} />
        </IPhone>
      </div>
      <p className="mt-4 text-center">
        <a href={PREVIEW_SRC} target="_blank" rel="noopener" className="font-display text-[0.64rem] uppercase tracking-[0.2em] text-maroon underline decoration-gold/60 underline-offset-4">
          Open it full screen ↗
        </a>
      </p>
    </div>
  );
}

/** phones: the preview slides up over the form, and stays loaded so it opens instantly next time */
function PreviewSheet({ open, onClose, frameRef }: { open: boolean; onClose: () => void; frameRef: React.RefObject<HTMLIFrameElement | null> }) {
  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);
  return (
    <div className={`fixed inset-0 z-50 transition-[visibility] duration-500 lg:hidden ${open ? "visible" : "invisible"}`} aria-hidden={!open} role="dialog" aria-modal="true" aria-label="Live preview">
      <div onClick={onClose} className={`absolute inset-0 bg-black/45 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} />
      <div className={`absolute inset-x-0 bottom-0 glass flex h-[94svh] flex-col overflow-hidden rounded-t-[1.75rem] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${open ? "translate-y-0" : "translate-y-full"}`}>
        <span className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-ink/20" aria-hidden="true" />
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gold/30 px-4 pb-3 pt-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-display text-[0.6rem] uppercase tracking-[0.2em] text-gold-deep">
              <span className="h-2 w-2 rounded-full bg-[#25D366]" aria-hidden="true" /> Live preview
            </p>
            <p className="truncate font-serif text-base text-ink">Your invitation, as filled so far</p>
          </div>
          <button type="button" onClick={onClose} className="btn-primary shrink-0 !px-4 !py-2.5 !text-[0.64rem]">
            <X className="h-4 w-4" aria-hidden="true" /> Back to form
          </button>
        </div>
        <div className="relative min-h-0 flex-1">
          <iframe ref={frameRef} src={PREVIEW_SRC} title="Live preview of your invitation" className="absolute inset-0 h-full w-full border-0 bg-ivory" />
        </div>
      </div>
    </div>
  );
}

const useWide = () => {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
};

const TEXTY = "input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]), textarea, select";

/* ---------------- the form ---------------- */

const STEPS = [
  { label: "Your details", title: "Order your invitation", sub: "Four answers, then you pay. Parents, events and photos come later." },
  { label: "Pay", title: "Review & pay", sub: "" },
];
/** Google Analytics event of each step (the first keeps the name it always had) */
const STEP_EVENTS = ["form_step_1_design", "form_step_2_review"];

/** a saved order from an earlier visit, also from the longer form this one replaced */
function restore(saved: string | null): Order {
  const draft = { ...emptyOrder(), ...(saved ? (JSON.parse(saved) as Partial<Order>) : {}) };
  const filled = draft.events.filter((e, i) => e.date || e.time || e.venue || i === mainEvent(draft));
  return { ...draft, events: filled.length ? filled : [emptyEvent("Wedding")] };
}

export default function OrderForm() {
  const params = useSearchParams();
  const [o, setO] = useState<Order>(() => emptyOrder());
  const [step, setStep] = useState(0);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [tried, setTried] = useState(false);
  /** the order is paid and placed; from here `o` is where its details are filled in */
  const [done, setDone] = useState<null | { emailed: boolean }>(null);
  const [sent, setSent] = useState(false);
  /** a paid order from an earlier visit, its details still to come */
  const [waiting, setWaiting] = useState<PlacedOrder | null>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paying, setPaying] = useState(false);
  const paid = paidOnline(o);
  /** a payment message (cancelled, failed) stays up until they try again */
  const payNote = useRef(false);
  // is the order email switched on?
  const [mail, setMail] = useState(false);
  useEffect(() => {
    if (!ORDER_ENDPOINT.startsWith("/")) return setMail(true); // an outside endpoint (the Apps Script) always emails
    fetch(ORDER_ENDPOINT, { cache: "no-store" })
      .then((r) => r.json())
      .then((r: { ready?: boolean; email?: boolean }) => setMail(r.ready === true || r.email === true))
      .catch(() => setMail(false));
  }, []);
  const [sheet, setSheet] = useState(false);
  const [sheetMounted, setSheetMounted] = useState(false);
  const wide = useWide();
  const top = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // the saved draft is restored before anything is saved, so an empty form never overwrites it
  const [loaded, setLoaded] = useState(false);

  // restore a saved draft; the design, colour and ?video=1 in the address win
  useEffect(() => {
    let draft = emptyOrder();
    try {
      draft = restore(localStorage.getItem(STORE));
      const p = JSON.parse(localStorage.getItem(PLACED) ?? "null") as PlacedOrder | null;
      if (p?.order && Date.now() - p.at < 60 * 86_400_000) setWaiting(p);
    } catch {}
    const t = params.get("theme");
    if (t && themeById(t)) {
      draft.theme = t as ThemeId;
      draft.color = themeById(t)!.colors[0].id;
      Object.assign(draft, faithDefaults(themeById(t)!.tags));
      nameMainEvent(draft);
    }
    const c = params.get("color");
    const th = themeById(draft.theme);
    if (th && c && th.colors.some((x) => x.id === c)) draft.color = c;
    if (th && !th.colors.some((x) => x.id === draft.color)) draft.color = th.colors[0].id;
    if (params.get("video") === "1") draft.video = true;
    if (!draft.id) draft.id = newOrderId();
    setO(draft);
    if (paidOnline(draft)) setStep(1); // paid, but the order didn't get through last time: straight to "Place order"
    setLoaded(true);
  }, [params]);

  useEffect(() => {
    if (!loaded) return;
    try {
      if (!done) localStorage.setItem(STORE, JSON.stringify(o));
      else if (sent) localStorage.removeItem(PLACED);
      else localStorage.setItem(PLACED, JSON.stringify({ order: o, emailed: done.emailed, at: Date.now() } satisfies PlacedOrder));
    } catch {}
  }, [o, loaded, done, sent]);

  const set: SetOrder = (fn) =>
    setO((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });

  /* ---- live preview: the form posts the order (and the part being filled in) into the preview frame ---- */
  const frame = useRef<HTMLIFrameElement | null>(null);
  const latest = useRef(o);
  latest.current = o;
  const focus = useRef("home");
  const showing = wide || sheet;
  const post = useCallback(() => {
    const msg: PreviewMessage = { type: "softmond:order", order: latest.current, focus: focus.current };
    frame.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);
  useEffect(() => {
    const onMsg = (e: MessageEvent) => e.origin === window.location.origin && e.data?.type === "softmond:ready" && post();
    window.addEventListener("message", onMsg);
    return () => window.removeEventListener("message", onMsg);
  }, [post]);
  useEffect(() => {
    if (!showing) return;
    const t = window.setTimeout(post, 120);
    return () => window.clearTimeout(t);
  }, [o, showing, post]);

  // analytics: how far people get (form_step_1_design, form_step_2_review; then the payment window, and the details page)
  useEffect(() => {
    if (!loaded) return;
    track(done ? "order_details_open" : STEP_EVENTS[step], { theme: latest.current.theme, design: latest.current.theme, color: latest.current.color });
    focus.current = "home";
    post();
  }, [step, loaded, done, post]);

  /* ---- typing on a phone: keep the box being typed in visible (above the keyboard and the Continue bar),
         and point the preview at what is being filled in ---- */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const onIn = (e: FocusEvent) => {
      const t = e.target as HTMLElement;
      const pv = t.closest?.("[data-pv]")?.getAttribute("data-pv");
      if (pv && pv !== focus.current) {
        focus.current = pv;
        post();
      }
      if (!t.matches?.(TEXTY)) return;
      if (window.innerWidth >= 640) return;
      // once the keyboard has slid up, make sure the box isn't hidden under it or the header
      window.setTimeout(() => {
        if (document.activeElement !== t) return;
        const r = t.getBoundingClientRect();
        const vh = window.visualViewport?.height ?? window.innerHeight;
        if (r.top < 76 || r.bottom > vh - 84) t.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 380);
    };
    el.addEventListener("focusin", onIn);
    return () => {
      el.removeEventListener("focusin", onIn);
    };
  }, [post]);

  const go = (n: number) => {
    payNote.current = false;
    setError("");
    setTried(false);
    setStep(n);
  };
  // every step opens at its top: jump there before the new step is painted
  const firstStep = useRef(true);
  useLayoutEffect(() => {
    if (firstStep.current) return void (firstStep.current = false);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [step, done]);
  /** a missing answer: say what, then take them straight to the first empty box */
  const flag = (msg: string) => {
    setError(msg);
    setTried(true);
    window.setTimeout(() => {
      const bad = root.current?.querySelector<HTMLElement>(".of-field :is(input, textarea):invalid");
      if (!bad) return root.current?.querySelector("[role=alert]")?.scrollIntoView({ block: "center", behavior: "smooth" });
      bad.scrollIntoView({ block: "center", behavior: "smooth" });
      bad.focus({ preventScroll: true });
    }, 30);
  };
  /** what the review step still needs, all in one message */
  const payGaps = useCallback(() => {
    const g: string[] = [];
    if (o.customer.email.trim() && !/^\S+@\S+\.\S+$/.test(o.customer.email.trim())) g.push("check your email address (or leave it empty)");
    if (!agree) g.push("tick the box to accept the refund, privacy & terms");
    return g.length ? `Please ${g.join(" and ")}.` : null;
  }, [o.customer, agree]);
  /** a problem that isn't one box: show the message where they can see it */
  const say = (msg: string) => {
    setError(msg);
    window.setTimeout(() => root.current?.querySelector("[role=alert]")?.scrollIntoView({ block: "center", behavior: "smooth" }), 30);
  };
  const next = () => {
    const msg = firstGaps(o);
    if (msg) return flag(msg);
    go(1);
  };
  // the message goes away as soon as the gap is filled
  useEffect(() => {
    if (!error || failed || payNote.current) return;
    const now = step ? payGaps() : firstGaps(o);
    if (now !== error) setError(now ?? "");
  }, [o, error, failed, step, payGaps]);

  const openPreview = () => {
    setSheetMounted(true);
    setSheet(true);
    window.setTimeout(post, 60);
  };
  const closePreview = useCallback(() => setSheet(false), []);

  /** Place order: pay, make the order summary, email it and add the sheet row — all before the thank-you page */
  const submit = async () => {
    if (sending || paying) return;
    payNote.current = false;
    const gap = firstGaps(o);
    if (gap) {
      go(0);
      return flag(gap);
    }
    const last = payGaps();
    if (last) {
      setTried(true);
      return say(last);
    }
    setError("");
    setFailed(false);
    let order: Order = { ...o, createdAt: new Date().toISOString(), customer: { ...o.customer, name: coupleNames(o) }, source: orderSource() };
    // the Razorpay window first — the order is placed once the payment is verified
    if (!paidOnline(order)) {
      setPaying(true);
      const p = await payOnline(order);
      setPaying(false);
      if (!p.ok) {
        payNote.current = true;
        setFailed(!!p.unverified);
        return say(`${p.error.replace(/\.$/, "")}.`);
      }
      order = { ...order, payment: { ...order.payment, razorpay: p.razorpay } };
      set((x) => void (x.payment.razorpay = p.razorpay)); // kept in the saved draft, so trying again never asks them to pay twice
    }
    setSending(true);
    try {
      const pdf = await makeOrderPdf(orderPdfHtml(order, "", [])).catch(() => null);
      const res = await fetch(ORDER_ENDPOINT, { method: "POST", body: JSON.stringify(await mailBody(order, [], pdf)) }).catch(() => null);
      const r = ((await res?.json().catch(() => null)) ?? {}) as { ok?: boolean; emailed?: boolean; error?: string };
      if (!res) throw new Error("No internet connection");
      if (!res.ok || !r.ok) throw new Error(r.error || "We couldn't send your order");
      try {
        localStorage.removeItem(STORE);
      } catch {}
      setO(order);
      setDone({ emailed: r.emailed === true });
    } catch (e) {
      setFailed(true);
      setError(`${(e as Error).message.replace(/\.$/, "")}. Nothing is lost — tap Place order to try again, or send your order on WhatsApp.`);
    } finally {
      setSending(false);
    }
  };

  // closing the page while the order is being placed would lose it
  useEffect(() => {
    if (!sending) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [sending]);

  const shell = "mx-auto max-w-6xl scroll-mt-20 px-4 pb-28 pt-5 sm:px-6 sm:pt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 xl:gap-16";
  const aside = (
    <>
      <aside className="hidden lg:block" aria-label="Live preview">
        {wide && <PreviewPanel o={o} frameRef={frame} />}
      </aside>
      {!wide && sheetMounted && <PreviewSheet open={sheet} onClose={closePreview} frameRef={frame} />}
    </>
  );

  if (done)
    return (
      <div ref={top} className={shell} data-design={o.theme} data-design-color={o.color}>
        <div ref={root} data-form-root className="min-w-0 [overflow-anchor:none]">
          <Placed o={o} emailed={done.emailed} sent={sent} extras={extras} onChange={() => setSent(false)}>
            <DetailsForm
              o={o}
              set={set}
              extras={extras}
              setExtras={setExtras}
              onSent={() => {
                setSent(true);
                window.scrollTo({ top: 0 });
              }}
              preview={
                <button type="button" onClick={openPreview} aria-label="Preview your invitation" className="btn-outline !px-4 lg:hidden">
                  <Eye className="h-4 w-4" aria-hidden="true" /> <span className="max-[374px]:sr-only">Preview</span>
                </button>
              }
            />
          </Placed>
        </div>
        {aside}
      </div>
    );

  const s = STEPS[step];
  return (
    <div ref={top} className={shell} data-design={o.theme} data-design-color={o.color} data-place={step ? "order-review" : "order-details"}>
      <div ref={root} data-form-root data-tried={tried || undefined} className="min-w-0 [overflow-anchor:none]">
        {waiting && step === 0 && (
          <button
            type="button"
            onClick={() => {
              setO(waiting.order);
              setDone({ emailed: waiting.emailed });
              setWaiting(null);
            }}
            className="glass-card mb-5 flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left font-serif text-base leading-snug text-ink"
          >
            <Check className="h-5 w-5 shrink-0 text-[#1E9E55]" aria-hidden="true" />
            <span>
              Your order <b className="whitespace-nowrap font-medium">{waiting.order.id}</b> is paid and placed. <span className="text-maroon underline underline-offset-4">Add its details</span>
            </span>
            <ArrowRight className="ml-auto h-5 w-5 shrink-0 text-maroon" aria-hidden="true" />
          </button>
        )}

        <div className="flex items-center justify-between gap-3">
          <ol aria-label="Order steps" className="flex items-center gap-2">
            {STEPS.map((x, i) => (
              <li key={x.label} aria-current={i === step ? "step" : undefined} className={`flex items-center gap-1.5 font-serif text-base ${i === step ? "text-ink" : "text-ink-soft max-[419px]:[&>span:last-child]:sr-only"}`}>
                <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[0.85rem] ${i <= step ? "bg-maroon text-ivory" : "bg-gold/20 text-ink-soft"}`}>{i < step ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : i + 1}</span>
                <span>{x.label}</span>
              </li>
            ))}
          </ol>
          <p className="flex shrink-0 items-center gap-2 font-serif text-lg text-ink">
            <Price amount={amount(o)} />
            {!o.video && <Off className="text-[0.8rem]" />}
          </p>
        </div>

        <h1 className="mt-3 font-script text-[clamp(2.1rem,8.6vw,3.2rem)] leading-tight text-maroon">{s.title}</h1>
        {s.sub && <p className="mt-1 font-serif text-lg leading-snug text-ink-soft">{s.sub}</p>}

        <div className="mt-4 sm:mt-6">{step ? <Review o={o} set={set} agree={agree} setAgree={setAgree} mail={mail} onEdit={() => go(0)} onPreview={openPreview} /> : <Basics o={o} set={set} onPreview={openPreview} />}</div>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-maroon/30 bg-maroon/5 px-4 py-3 font-serif text-base text-maroon">
            {error}
            {failed && step === 1 && (
              <PrivateChat message={() => orderWhatsapp(o)} icon="h-4 w-4" className="mt-2 flex items-center gap-2 font-medium text-[#1E9E55] underline underline-offset-2">
                Send my order on WhatsApp
              </PrivateChat>
            )}
          </div>
        )}

        <div data-order-bar className="max-sm:glass-bar sticky bottom-0 z-30 -mx-4 mt-6 flex gap-2.5 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:gap-3 sm:p-0">
          {step === 1 && !paid && (
            <button type="button" onClick={() => go(0)} className="btn-outline !px-4 sm:!px-6" aria-label="Back">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> <span className="max-sm:sr-only">Back</span>
            </button>
          )}
          <PrivateChat message={() => (paid ? orderWhatsapp(o) : orderAsk(o))} aria-label="Order on WhatsApp" className={`btn-outline !border-[#25D366]/70 !px-4 [&>svg]:text-[#25D366] ${step ? "" : "flex-1"}`}>
            <span className={step ? "max-sm:sr-only" : ""}>WhatsApp</span>
          </PrivateChat>
          {step === 1 ? (
            <button type="button" onClick={submit} disabled={sending || paying} aria-busy={sending || paying} className="btn-primary flex-1 !px-3 disabled:opacity-80">
              {sending || paying ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : !paid ? <ShieldCheck className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
              {paying ? "Waiting for payment…" : sending ? "Placing your order…" : !paid ? `Pay ${inr(amount(o))} & place order` : "Place order"}
            </button>
          ) : (
            <button type="button" onClick={next} className="btn-primary flex-[1.4] !px-4">
              Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <TrustLine newTab className="mt-4 justify-center font-serif text-base text-ink-soft" />
        <p className="mt-3 text-balance text-center font-serif text-base text-ink-soft">Your answers are saved on this device as you type.</p>
      </div>
      {aside}
      {sending && <Placing />}
    </div>
  );
}

/* ---------------- after ordering ---------------- */

/** covers the page while the order is placed, so nothing can be tapped twice */
function Placing() {
  return (
    <div role="status" aria-live="assertive" className="glass-veil fixed inset-0 z-[100] flex items-center justify-center px-6">
      <div className="glass w-full max-w-sm rounded-3xl px-6 py-8 text-center">
        <Loader2 className="mx-auto h-9 w-9 animate-spin text-maroon" aria-hidden="true" />
        <p className="mt-4 font-script text-4xl leading-tight text-maroon">Placing your order…</p>
        <p className="mt-2 font-serif text-lg leading-snug text-ink-soft">Preparing your order summary and sending it to Softmond. This takes a few seconds — please keep this page open.</p>
      </div>
    </div>
  );
}

/** the thank-you page: the order ID, then the details form (children) until the details are sent */
function Placed({ o, emailed, sent, extras, onChange, children }: { o: Order; emailed: boolean; sent: boolean; extras: Extra[]; onChange: () => void; children: ReactNode }) {
  const [making, setMaking] = useState(false);
  const pdf = async () => {
    setMaking(true);
    await downloadOrderPdf(orderPdfHtml(o, "", extras), pdfName(o)).catch(() => {});
    setMaking(false);
  };
  const steps = [
    "We confirm your order on WhatsApp within 24 hours.",
    ...(sent ? [] : ["You add the details above, or send them on WhatsApp."]),
    "We design your invitation and send a private preview.",
    `Your final link${o.video ? " and video arrive" : " arrives"} within ${BUSINESS.deliveryDays} days.`,
  ];
  return (
    <>
      <div className="text-center">
        <h1 className="font-script text-[clamp(2.4rem,9vw,3.4rem)] leading-tight text-maroon">{sent ? "Details received" : "Thank you!"}</h1>
        <p role="status" className="mx-auto mt-2 max-w-xl font-serif text-lg leading-snug text-ink">
          {sent ? "Thank you. They are with your order" : "Your payment is received and your order is placed. Order ID"} <b className="select-all whitespace-nowrap font-medium">{o.id}</b>.
          {sent ? " Anything still missing can come on WhatsApp." : ""}
          {!sent && emailed && o.customer.email ? ` Your confirmation is on its way to ${o.customer.email}.` : ""}
        </p>
      </div>
      {!sent && (
        <section className="mt-7" aria-labelledby="details-title">
          <h2 id="details-title" className="font-script text-[1.9rem] leading-tight text-maroon">Now, what goes on the invitation?</h2>
          <p className="mb-4 mt-1 font-serif text-lg leading-snug text-ink-soft">All of this is optional. Fill in what you have, skip the rest, and send it on WhatsApp whenever it&apos;s ready.</p>
          {children}
        </section>
      )}
      <ol className="mx-auto mt-10 max-w-md space-y-3 text-left font-serif text-lg leading-snug text-ink">
        {steps.map((t, i) => (
          <li key={t} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-maroon text-[0.95rem] text-ivory">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
        <button type="button" onClick={pdf} disabled={making} className="btn-outline">
          {making ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />} Download order summary
        </button>
        <PrivateChat message={() => orderWhatsapp(o)} icon="h-4 w-4 text-[#25D366]" className="btn-outline !border-[#25D366]">
          Message us on WhatsApp
        </PrivateChat>
        {sent && (
          <button type="button" onClick={onChange} className="btn-outline">
            <Pencil className="h-4 w-4" aria-hidden="true" /> Change a detail
          </button>
        )}
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
      </div>
      <p className="text-center">
        <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-serif text-lg text-ink-soft hover:text-maroon">
          <InstagramIcon className="h-5 w-5 text-[#C13584]" /> Follow {BUSINESS.instagramHandle}
        </a>
      </p>
    </>
  );
}
