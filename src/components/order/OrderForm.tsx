"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Download, Eye, Loader2, Pencil, Plus, ShieldCheck, Trash2, X } from "lucide-react";
import Price from "../Price";
import InstagramIcon from "../InstagramIcon";
import WhatsAppIcon from "../WhatsAppIcon";
import IPhone from "../site/IPhone";
import type { PreviewMessage } from "./LivePreview";
import { BUSINESS, inr, ORDER_ENDPOINT, whatsappOrderUrl } from "@/lib/site";
import { track, trackOnce } from "@/lib/track";
import { downloadOrderPdf, makeOrderPdf } from "@/lib/pdf";
import { colorOf, hex, themes, themeById } from "@/lib/themes";
import type { ThemeId } from "@/lib/types";
import { amount, emptyEvent, emptyOrder, faithDefaults, newOrderId, orderPdfHtml, orderWhatsapp, paidOnline, slugFor, summary, WHATSAPP_TEMPLATE, type Order, type OrderEvent, type OrderPerson } from "@/lib/order";

const STORE = "softmond-order-v1";

/* ---------------- online payment (Razorpay Standard Checkout) ---------------- */

type RzpSuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RzpCheckout = { open: () => void; on: (event: "payment.failed", cb: (r: { error?: { description?: string } }) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RzpCheckout;
  }
}

let checkoutScript: Promise<boolean> | null = null;
/** Razorpay's checkout.js, loaded once — when the payment step opens */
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

/* ---------------- small form pieces ---------------- */

const inputCls =
  "glass-field w-full rounded-xl px-4 py-3 font-serif text-lg text-ink placeholder:text-ink-soft/45";

/**
 * A labelled field. `pv` names the part of the invitation it fills (home, events, venue, family):
 * focusing it scrolls the live preview there, so the customer sees their words land.
 */
function Field({ label, hint, required, pv, className = "", children }: { label: string; hint?: string; required?: boolean; pv?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`of-field block ${className}`} data-pv={pv}>
      <span className="mb-1.5 block font-display text-[0.7rem] uppercase tracking-[0.16em] text-gold-deep">
        {label}
        {required && <span className="text-maroon"> *</span>}
      </span>
      {children}
      <span className="of-err mt-1 hidden font-serif text-sm text-maroon">Please fill this in</span>
      {hint && <span className="mt-1 block font-serif text-sm italic text-ink-soft">{hint}</span>}
    </label>
  );
}

/** the phone keyboard's "Next" key moves to the next box (and closes the keyboard after the last one) */
function nextField(from: HTMLElement) {
  const root = from.closest("[data-form-root]");
  if (!root) return from.blur();
  const all = Array.from(root.querySelectorAll<HTMLElement>("input:not([type=checkbox]):not([type=radio]):not([type=file]):not([disabled]), textarea")).filter((el) => el.offsetParent !== null);
  const next = all[all.indexOf(from) + 1];
  if (next) next.focus();
  else from.blur();
}

function Text({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <input
      enterKeyHint="next"
      {...rest}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          nextField(e.currentTarget);
        }
      }}
      className={inputCls}
    />
  );
}

function Area({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  return <textarea rows={3} {...rest} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} resize-y`} />;
}

function Pills<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { v: T; label: ReactNode }[] }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup">
      {options.map((o) => (
        <button
          key={o.v}
          type="button"
          role="radio"
          aria-checked={value === o.v}
          onClick={() => onChange(o.v)}
          className="glass-chip flex items-center gap-1.5 rounded-full px-4 py-2.5 font-serif text-base"
        >
          {value === o.v && <Check className="h-4 w-4" aria-hidden="true" />}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Card({ title, note, children }: { title?: string; note?: string; children: ReactNode }) {
  return (
    <div className="glass-card rounded-2xl p-5 sm:p-6">
      {title && (
        <h3 className="mb-4 font-script text-3xl leading-tight text-maroon">
          {title}
          {note && <span className="ml-2 align-middle font-display text-[0.6rem] uppercase tracking-[0.18em] text-ink-soft">{note}</span>}
        </h3>
      )}
      <div className="space-y-4">{children}</div>
    </div>
  );
}

/* ---------------- steps ---------------- */

type StepProps = { o: Order; set: (fn: (o: Order) => void) => void; go?: (n: number) => void };

const secondName = (o: Order) => (o.language === "pa" ? "ਪੰਜਾਬੀ" : o.language === "en" ? "" : "हिंदी");

function PersonFields({ who, o, set }: { who: "groom" | "bride"; o: Order; set: StepProps["set"] }) {
  const p: OrderPerson = o[who];
  const up = (k: keyof OrderPerson) => (v: string) => set((x) => void (x[who][k] = v));
  const isGroom = who === "groom";
  const second = secondName(o);
  const pa = o.language === "pa";
  return (
    <Card title={isGroom ? "Groom" : "Bride"}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={`${isGroom ? "Groom" : "Bride"}'s name`} required pv="home">
          <Text value={p.name} onChange={up("name")} placeholder={isGroom ? "e.g. Rohan" : "e.g. Ananya"} autoComplete="off" autoCapitalize="words" autoCorrect="off" required />
        </Field>
        {second && (
          <Field label={`Name in ${second}`} hint="Optional — we can write it for you" pv="home">
            <Text value={p.nameHi} onChange={up("nameHi")} placeholder={pa ? (isGroom ? "ਰੋਹਨ" : "ਅਨੰਨਿਆ") : isGroom ? "रोहन" : "अनन्या"} lang={pa ? "pa" : "hi"} autoComplete="off" />
          </Field>
        )}
        <Field label="Mother's name" pv="family">
          <Text value={p.mother} onChange={up("mother")} placeholder="Smt. …" autoCapitalize="words" autoComplete="off" />
        </Field>
        <Field label="Father's name" pv="family">
          <Text value={p.father} onChange={up("father")} placeholder="Shri …" autoCapitalize="words" autoComplete="off" />
        </Field>
        <Field label="City" required pv="family">
          <Text value={p.city} onChange={up("city")} placeholder="e.g. Jaipur" autoCapitalize="words" autoComplete="off" required />
        </Field>
        <Field label="Home address" hint="Shown under the name (optional)" pv="family">
          <Text value={p.address} onChange={up("address")} placeholder="House / area" autoComplete="off" />
        </Field>
      </div>
    </Card>
  );
}

/**
 * The chosen design, shown big — with its colours and live demo — so a visitor who arrived from a template
 * sees exactly what they picked. The full collection opens only when they ask to change it.
 */
function DesignPicker({ o, set }: StepProps) {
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
    });
    setBrowsing(false);
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div ref={top} className="scroll-mt-24 space-y-5">
      {/* the selected design */}
      <div className="ornate-card overflow-hidden p-5 sm:p-7">
        <div className="grid items-center gap-6 sm:grid-cols-[12rem_1fr]">
          <Link href={`/demo/${t.id}?color=${c.id}`} target="_blank" className="group relative mx-auto block w-40 sm:w-full" aria-label={`Open the ${t.name} live demo`}>
            <IPhone bar={hex(c.palette.paper)} dark={c.dark} tone={c.dark ? "black" : "desert"} className="transition duration-500 group-hover:-translate-y-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={`${t.id}-${c.id}`} src={`/themes/${t.id}-${c.id}.jpg`} alt={`${t.name} · ${c.name}`} className="h-full w-full object-cover object-top" />
            </IPhone>
            <span className="absolute -right-3 -top-2 z-10 flex items-center gap-1 rounded-full bg-maroon px-3 py-1 font-display text-[0.6rem] uppercase tracking-[0.16em] text-ivory shadow-card">
              <Check className="h-3 w-3" /> Selected
            </span>
          </Link>
          <div className="text-center sm:text-left">
            <p className="eyebrow">Your design</p>
            <h3 className="mt-1 font-script text-[2.6rem] leading-tight text-maroon">{t.name}</h3>
            <p className="font-serif text-lg leading-snug text-ink-soft">{t.tagline}</p>

            <p className="mt-5 font-display text-[0.65rem] uppercase tracking-[0.18em] text-ink-soft">
              Colour · <span className="text-maroon">{c.name}</span>
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2 sm:justify-start" role="radiogroup" aria-label="Colour">
              {t.colors.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  role="radio"
                  aria-checked={x.id === c.id}
                  aria-label={x.name}
                  title={x.name}
                  onClick={() => set((o2) => void (o2.color = x.id))}
                  className={`h-10 w-10 rounded-full border-2 shadow-sm transition ${x.id === c.id ? "scale-110 border-maroon ring-2 ring-maroon/20 ring-offset-2 ring-offset-ivory" : "border-white/80 hover:scale-105"}`}
                  style={{ background: `linear-gradient(135deg, ${hex(x.palette.paper)} 0 48%, ${hex(x.palette.primary)} 52% 100%)` }}
                />
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button type="button" onClick={() => setBrowsing((b) => !b)} aria-expanded={browsing} className="btn-outline !px-5 !py-2.5 !text-[0.68rem]">
                {browsing ? "Keep this design" : `Change design (${themes.length})`}
              </button>
              <Link href={`/demo/${t.id}?color=${c.id}`} target="_blank" className="btn-outline !border-transparent !bg-transparent !px-5 !py-2.5 !text-[0.68rem] underline decoration-gold/60 underline-offset-4">
                Open live demo ↗
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* the rest of the collection — only when asked for */}
      {browsing && (
        <div className="glass-card rounded-2xl p-4 sm:p-5">
          <p className="mb-4 text-center font-serif text-base text-ink-soft">Tap a design to switch to it.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {themes.map((x) => (
              <button
                key={x.id}
                type="button"
                onClick={() => choose(x.id)}
                aria-pressed={o.theme === x.id}
                className={`group overflow-hidden rounded-2xl border-2 bg-ivory text-left transition ${o.theme === x.id ? "border-maroon shadow-card" : "border-gold/30 hover:border-gold"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/themes/${x.id}.jpg`} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover object-top" />
                <span className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="font-serif text-sm leading-tight text-ink">{x.name}</span>
                  {o.theme === x.id && <Check className="h-4 w-4 shrink-0 text-maroon" aria-hidden="true" />}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const shortDate = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "");

/** One event. The four things every guest needs come first; address, map and a note fold away until wanted. */
function EventCard({ e, i, o, set }: { e: OrderEvent; i: number; o: Order; set: StepProps["set"] }) {
  const up = (k: keyof OrderEvent) => (v: string) => set((x) => void (x.events[i][k] = v));
  const [more, setMore] = useState(!!(e.venueAddress || e.mapsLink || e.note));
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-[0.62rem] uppercase tracking-[0.2em] text-ink-soft">
            Event {i + 1}
            {e.date && ` · ${shortDate(e.date)}`}
          </p>
          <h3 className="truncate font-script text-3xl leading-tight text-maroon">{e.name.trim() || "New event"}</h3>
        </div>
        {o.events.length > 1 && (
          <button type="button" onClick={() => set((x) => void x.events.splice(i, 1))} className="mt-1 flex shrink-0 items-center gap-1 font-display text-xs uppercase tracking-[0.14em] text-ink-soft hover:text-maroon">
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
          </button>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event name" required pv="events">
          <Text value={e.name} onChange={up("name")} placeholder="Haldi, Sangeet, Wedding…" list="event-names" autoCapitalize="words" autoComplete="off" required />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date" required pv="events">
            <Text type="date" value={e.date} onChange={up("date")} min={today()} required />
          </Field>
          <Field label="Time" required pv="events">
            <Text type="time" value={e.time} onChange={up("time")} required />
          </Field>
        </div>
        <Field label="Venue name" required pv="venue" className="sm:col-span-2">
          <Text value={e.venue} onChange={up("venue")} placeholder="Hotel / lawn / home" autoCapitalize="words" autoComplete="off" required />
        </Field>
        {more ? (
          <>
            <Field label="Venue address" pv="venue">
              <Text value={e.venueAddress} onChange={up("venueAddress")} placeholder="Area, city" autoComplete="off" />
            </Field>
            <Field label="Google Maps link" hint="Google Maps → Share → Copy link" pv="venue">
              <Text value={e.mapsLink} onChange={up("mapsLink")} placeholder="https://maps.app.goo.gl/…" inputMode="url" autoComplete="off" />
            </Field>
            <Field label="Note for guests" pv="events" className="sm:col-span-2">
              <Text value={e.note} onChange={up("note")} placeholder="Dress code, colour theme…" autoComplete="off" />
            </Field>
          </>
        ) : (
          <button type="button" onClick={() => setMore(true)} className="flex items-center gap-1.5 justify-self-start font-display text-[0.68rem] uppercase tracking-[0.14em] text-maroon sm:col-span-2">
            <Plus className="h-4 w-4" aria-hidden="true" /> Address, map link & note <span className="normal-case tracking-normal text-ink-soft">(optional)</span>
          </button>
        )}
      </div>
    </Card>
  );
}

/** "Please fill in the groom's city and the bride's name." — exactly what is still empty, in the order of the boxes */
function missing(fields: [string, string][], lead = "Please fill in "): string | null {
  const gaps = fields.filter(([v]) => !v.trim()).map(([, label]) => label);
  if (!gaps.length) return null;
  const list = gaps.length === 1 ? gaps[0] : `${gaps.slice(0, -1).join(", ")} and ${gaps[gaps.length - 1]}`;
  return lead ? `${lead}${list}.` : list;
}

const STEPS: { label: string; title: string; sub: string; focus: string; render: (p: StepProps) => ReactNode; check: (o: Order) => string | null }[] = [
  {
    label: "Design",
    title: "Your design",
    sub: "Pick a colour and language — your invitation updates as you go.",
    focus: "home",
    render: ({ o, set }) => (
      <div className="space-y-5">
        <DesignPicker o={o} set={set} />
        <Card title="Language">
          <Pills value={o.language} onChange={(v) => set((x) => void (x.language = v))} options={[{ v: "both", label: "English + हिंदी" }, { v: "pa", label: "English + ਪੰਜਾਬੀ" }, { v: "en", label: "English only" }, { v: "hi", label: "हिंदी only" }]} />
        </Card>
        <Card title="Blessing at the top">
          <Pills value={o.invocation} onChange={(v) => set((x) => void (x.invocation = v))} options={[{ v: "ganesh", label: "॥ श्री गणेशाय नमः ॥" }, { v: "bismillah", label: "Bismillah" }, { v: "ikonkar", label: "ੴ Ik Onkar" }, { v: "verse", label: "Bible verse" }, { v: "none", label: "None" }]} />
        </Card>
        <Card title="Plan">
          <Pills
            value={o.video ? "v" : "s"}
            onChange={(v) => set((x) => void (x.video = v === "v"))}
            options={[
              { v: "s", label: <>Website · <Price amount={BUSINESS.priceSite} /></> },
              { v: "v", label: <>Website + video · <Price amount={BUSINESS.priceSite + BUSINESS.priceVideo} /></> },
            ]}
          />
          <p className="font-serif text-base text-ink-soft">The video is a vertical recording of your invitation for WhatsApp status and Instagram.</p>
        </Card>
      </div>
    ),
    check: () => null,
  },
  {
    label: "Couple",
    title: "The couple",
    sub: "Names and parents, exactly as they should appear.",
    focus: "home",
    render: ({ o, set }) => (
      <div className="space-y-5">
        <PersonFields who="groom" o={o} set={set} />
        <PersonFields who="bride" o={o} set={set} />
        <Card title="Whose name comes first?">
          <div data-pv="home">
            <Pills
              value={o.first}
              onChange={(v) => set((x) => void (x.first = v))}
              options={[
                { v: "groom", label: `${o.groom.name.trim() || "Groom"} weds ${o.bride.name.trim() || "Bride"}` },
                { v: "bride", label: `${o.bride.name.trim() || "Bride"} weds ${o.groom.name.trim() || "Groom"}` },
              ]}
            />
          </div>
          <p className="font-serif text-base text-ink-soft">
            Your link: <span className="break-all text-maroon">wedding-invitation.softmond.com/{slugFor(o)}</span>
          </p>
        </Card>
        <Card title="Blessings of grandparents" note="Optional">
          <Field label="Grandparents' names" hint="e.g. Late Smt. Kamla Devi & Late Shri Ramesh Sharma" pv="home">
            <Text value={o.grandparents} onChange={(v) => set((x) => void (x.grandparents = v))} placeholder="Leave empty to skip" autoCapitalize="words" autoComplete="off" />
          </Field>
          <div className="flex flex-wrap items-center gap-3" data-pv="home">
            <Pills
              value={o.grandparentsOf}
              onChange={(v) => set((x) => void (x.grandparentsOf = v))}
              options={[
                { v: "groom", label: "Groom's side" },
                { v: "bride", label: "Bride's side" },
              ]}
            />
            <label className="flex items-center gap-2 font-serif text-base text-ink">
              <input type="checkbox" checked={o.grandparentsLate} onChange={(e) => set((x) => void (x.grandparentsLate = e.target.checked))} className="h-5 w-5 accent-[rgb(var(--c-maroon))]" />
              In loving memory (late)
            </label>
          </div>
        </Card>
      </div>
    ),
    check: (o) => missing([
      [o.groom.name, "the groom's name"],
      [o.groom.city, "the groom's city"],
      [o.bride.name, "the bride's name"],
      [o.bride.city, "the bride's city"],
    ]),
  },
  {
    label: "Events",
    title: "Events",
    sub: "Every ceremony guests are invited to — add or remove as you like.",
    focus: "events",
    render: ({ o, set }) => (
      <div className="space-y-5">
        {o.events.map((e, i) => (
          <EventCard key={i} e={e} i={i} o={o} set={set} />
        ))}
        <datalist id="event-names">
          {["Haldi", "Mehendi", "Haldi · Mehendi", "Sangeet", "Ring Ceremony", "Engagement", "Tilak", "Wedding", "Reception", "Nikah", "Walima", "Anand Karaj", "Cocktail"].map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        {o.events.length < 6 && (
          <button type="button" onClick={() => set((x) => void x.events.push(emptyEvent()))} className="btn-outline w-full">
            <Plus className="h-4 w-4" aria-hidden="true" /> Add another event
          </button>
        )}
      </div>
    ),
    check: (o) => {
      const bad = o.events.findIndex((e) => !e.name.trim() || !e.date || !e.time || !e.venue.trim());
      if (bad < 0) return null;
      const e = o.events[bad];
      const what = missing([[e.name, "name"], [e.date, "date"], [e.time, "time"], [e.venue, "venue"]], "")!;
      return `Event ${bad + 1}${e.name.trim() ? ` (${e.name.trim()})` : ""} still needs its ${what}.`;
    },
  },
  {
    label: "Family",
    title: "Family & contacts",
    sub: "Who invites the guests, and whom they can call. All optional.",
    focus: "family",
    render: ({ o, set }) => (
      <div className="space-y-5">
        <Card title="Lovingly invited by">
          <Field label="Names" hint="Usually the parents, e.g. Smt. Kavita & Shri Mahesh Sharma" pv="family">
            <Text value={o.hosts} onChange={(v) => set((x) => void (x.hosts = v))} autoCapitalize="words" autoComplete="off" />
          </Field>
        </Card>
        <Card title="Phone numbers on the invitation">
          {o.contacts.map((c, i) => (
            <div key={i} className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
              <Field label="Name" pv="family">
                <Text value={c.name} onChange={(v) => set((x) => void (x.contacts[i].name = v))} autoCapitalize="words" autoComplete="off" />
              </Field>
              <Field label="Mobile" pv="family">
                <Text value={c.phone} onChange={(v) => set((x) => void (x.contacts[i].phone = v.replace(/[^\d+ ]/g, "")))} inputMode="tel" type="tel" autoComplete="off" placeholder="98xxx xxxxx" />
              </Field>
              <button type="button" aria-label="Remove number" onClick={() => set((x) => void x.contacts.splice(i, 1))} className="mb-3 text-ink-soft hover:text-maroon disabled:opacity-30" disabled={o.contacts.length === 1}>
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
          {o.contacts.length < 3 && (
            <button type="button" onClick={() => set((x) => void x.contacts.push({ name: "", phone: "" }))} className="flex items-center gap-1.5 font-display text-xs uppercase tracking-[0.14em] text-maroon">
              <Plus className="h-4 w-4" aria-hidden="true" /> Add a number
            </button>
          )}
        </Card>
        <Card title="Relatives" note="Optional">
          <Field label="Eager to welcome you" hint="e.g. brother / cousin" pv="family">
            <Area value={o.welcome} onChange={(v) => set((x) => void (x.welcome = v))} rows={2} autoCapitalize="words" />
          </Field>
          <Field label="Awaiting your presence" hint="Elders — one name per line" pv="family">
            <Area value={o.elders} onChange={(v) => set((x) => void (x.elders = v))} autoCapitalize="words" />
          </Field>
          <Field label="With affection" hint="Little ones of the family" pv="family">
            <Area value={o.affection} onChange={(v) => set((x) => void (x.affection = v))} rows={2} autoCapitalize="words" />
          </Field>
        </Card>
      </div>
    ),
    check: (o) => (o.contacts.some((c) => c.phone && c.phone.replace(/\D/g, "").length < 10) ? "Please check the phone numbers (10 digits)." : null),
  },
  {
    label: "Review",
    title: "Review",
    sub: "Check everything once — tap Edit to change anything.",
    focus: "home",
    render: ({ o, set, go }) => (
      <div className="space-y-4">
        <Summary o={o} go={go} />
        <Card title="Anything else?" note="Optional">
          <Field label="Notes for us">
            <Area value={o.notes} onChange={(v) => set((x) => void (x.notes = v))} placeholder="Colours, wording, a special line for guests…" />
          </Field>
        </Card>
      </div>
    ),
    check: () => null,
  },
];

/** which step each review section is edited on */
const EDIT_STEP: Record<string, number> = { Order: 0, Style: 0, "Couple & families": 1, Events: 2, "Family & contacts": 3 };

function Summary({ o, go }: { o: Order; go?: (n: number) => void }) {
  return (
    <div className="space-y-4">
      {summary(o)
        .filter((s) => s.title !== "Customer & payment")
        .map((s) => ({ ...s, rows: s.title === "Style" ? s.rows.filter(([k]) => k !== "Notes") : s.rows }))
        .map((s) => (
          <div key={s.title} className="glass-card rounded-2xl p-5 sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="font-script text-3xl leading-tight text-maroon">{s.title}</h3>
              {go && EDIT_STEP[s.title] !== undefined && (
                <button type="button" onClick={() => go(EDIT_STEP[s.title])} className="glass-chip flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-[0.62rem] uppercase tracking-[0.14em] text-maroon">
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" /> Edit
                </button>
              )}
            </div>
            <dl className="divide-y divide-gold/15">
              {s.rows.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-2 sm:grid-cols-[13rem_1fr]">
                  <dt className="font-display text-[0.7rem] uppercase tracking-[0.14em] text-gold-deep">{k}</dt>
                  <dd className="whitespace-pre-line break-words font-serif text-base text-ink">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
    </div>
  );
}

/* ---------------- payment step ---------------- */

/** shrink a phone screenshot to a light JPEG before sending */
async function compress(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Extra = { name: string; data: string };

const pdfName = (o: Order) => `Softmond-Order-Summary-${o.id}.pdf`;

const asDataUrl = (b: Blob) => new Promise<string>((res, rej) => Object.assign(new FileReader(), { onload: (e: ProgressEvent<FileReader>) => res(String(e.target?.result)), onerror: rej }).readAsDataURL(b));

/** the order for the email: the PDF first, then the screenshot, then attachments — as many as fit in one upload (about 4 MB) */
async function mailBody(order: Order, shot: string, extras: Extra[], pdf: Blob | null) {
  const LIMIT = 4_100_000;
  const body: { order: Order; website: string; pdf?: string; screenshot?: string; attachments: Extra[] } = { order, website: "", attachments: [] };
  let size = JSON.stringify(order).length + 2000;
  const room = (n: number) => (size + n <= LIMIT ? ((size += n), true) : false);
  if (pdf) {
    const d = await asDataUrl(pdf).catch(() => "");
    if (d && room(d.length)) body.pdf = d;
  }
  if (room(shot.length)) body.screenshot = shot;
  for (const x of extras) if (room(x.data.length + x.name.length)) body.attachments.push(x);
  return body;
}


function Payment({ o, set, agree, setAgree, extras, setExtras, mail }: StepProps & { agree: boolean; setAgree: (b: boolean) => void; extras: Extra[]; setExtras: (e: Extra[]) => void; mail: boolean }) {
  const paid = paidOnline(o);
  useEffect(() => {
    loadCheckout(); // ready before they tap Pay
  }, []);
  return (
    <div className="space-y-5">
      {
        <div className="ornate-card p-4 sm:p-7">
          <div className="flex items-center justify-between gap-3 border-b border-gold/30 pb-3 sm:items-end sm:pb-4">
            <div>
              <p className="font-display text-[0.65rem] uppercase tracking-[0.18em] text-ink-soft">{paid ? "Paid" : "To pay"}</p>
              <p className="mt-1 font-display text-3xl font-light leading-none text-ink sm:text-4xl"><Price amount={amount(o)} /></p>
            </div>
            <p className="flex items-center gap-1.5 font-serif text-sm text-ink-soft">
              <ShieldCheck className="h-4 w-4 text-[#1E9E55]" aria-hidden="true" /> Secured by Razorpay
            </p>
          </div>
          {paid ? (
            <p role="status" className="mt-4 flex items-start gap-2 rounded-xl bg-[#1E9E55]/10 px-4 py-3 font-serif text-lg text-ink">
              <Check className="mt-1 h-4 w-4 shrink-0 text-[#1E9E55]" aria-hidden="true" />
              <span>
                Payment received · ID <b className="select-all font-medium">{o.payment.razorpay!.paymentId}</b>. Tap <b className="font-medium text-maroon">Place order</b> to finish.
              </span>
            </p>
          ) : (
            <ol className="mt-4 space-y-2 font-serif text-base leading-snug text-ink sm:text-lg">
              {[
                <>Fill in your contact below.</>,
                <>
                  Tap <b className="font-medium text-maroon">Pay {inr(amount(o))} &amp; place order</b>. A secure window opens: pay with Google Pay, PhonePe, Paytm or any UPI app, a card or netbanking.
                </>,
                <>Your order is placed the moment the payment goes through. No screenshot needed.</>,
              ].map((t, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-maroon font-display text-xs text-ivory">{i + 1}</span>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      }

      <Card title="Other attachments (optional)">
        <p className="font-serif text-base text-ink-soft">Couple photos, a design you like, a family list — up to 5 images. They are added to your order summary.</p>
        {extras.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {extras.map((x, i) => (
              <div key={i} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.data} alt={x.name} className="h-20 w-20 rounded-lg border border-gold/40 object-cover" />
                <button type="button" aria-label={`Remove ${x.name}`} onClick={() => setExtras(extras.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-maroon text-ivory shadow">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        {extras.length < 5 && (
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gold/50 bg-ivory-deep px-4 py-4 font-serif text-lg text-ink hover:border-maroon/50">
            <Plus className="h-5 w-5 text-gold-deep" aria-hidden="true" /> Add images
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={async (e) => {
                const files = [...(e.target.files ?? [])].slice(0, 5 - extras.length);
                const added = await Promise.all(files.map(async (f) => ({ name: f.name, data: await compress(f) })));
                setExtras([...extras, ...added]);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </Card>

      <Card title="Your contact">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Your name" required>
            <Text value={o.customer.name} onChange={(v) => set((x) => void (x.customer.name = v))} autoComplete="name" />
          </Field>
          <Field label={mail ? "Email (for your confirmation)" : "Email (optional)"} hint={mail ? "Your confirmation and order summary are emailed here" : "In case we need to reach you"}>
            <Text type="email" value={o.customer.email} onChange={(v) => set((x) => void (x.customer.email = v.trim()))} autoComplete="email" />
          </Field>
          <Field label="WhatsApp number" required>
            <Text value={o.customer.whatsapp} onChange={(v) => set((x) => void (x.customer.whatsapp = v.replace(/[^\d+ ]/g, "")))} inputMode="tel" autoComplete="tel" type="tel" />
          </Field>
        </div>
        <label className="flex items-start gap-3 font-serif text-base text-ink">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-[rgb(var(--c-maroon))]" />
          <span>
            I agree to the{" "}
            <Link href="/policies" target="_blank" className="text-maroon underline underline-offset-4">
              refund, privacy &amp; terms
            </Link>
            .
          </span>
        </label>
      </Card>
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

export default function OrderForm() {
  const params = useSearchParams();
  const [o, setO] = useState<Order>(() => emptyOrder());
  const [step, setStep] = useState(0);
  const shot = ""; // no payment screenshot any more: every order is paid online
  const [extras, setExtras] = useState<Extra[]>([]);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [tried, setTried] = useState(false);
  const [done, setDone] = useState<null | { order: Order; shot: string; extras: Extra[]; emailed: boolean }>(null);
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  // every order is paid online (Razorpay)
  const [paying, setPaying] = useState(false);
  const paid = paidOnline(o);
  /** a payment message (cancelled, failed) stays up until they try again */
  const payNote = useRef(false);
  // is the order email switched on? (otherwise the order goes by WhatsApp)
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
  const chips = useRef<HTMLOListElement>(null);
  // the saved draft is restored before anything is saved, so an empty form never overwrites it
  const [loaded, setLoaded] = useState(false);

  // restore a saved draft; ?theme= and ?video=1 from the landing page win
  useEffect(() => {
    let draft = emptyOrder();
    try {
      const saved = localStorage.getItem(STORE);
      if (saved) draft = { ...draft, ...JSON.parse(saved) };
    } catch {}
    const t = params.get("theme");
    if (t && themeById(t)) {
      draft.theme = t as ThemeId;
      draft.color = themeById(t)!.colors[0].id;
      Object.assign(draft, faithDefaults(themeById(t)!.tags));
    }
    const c = params.get("color");
    const th = themeById(draft.theme);
    if (th && c && th.colors.some((x) => x.id === c)) draft.color = c;
    if (th && !th.colors.some((x) => x.id === draft.color)) draft.color = th.colors[0].id;
    if (params.get("video") === "1") draft.video = true;
    if (!draft.id) draft.id = newOrderId();
    setO(draft);
    setLoaded(true);
  }, [params]);

  useEffect(() => {
    if (!loaded || done) return;
    try {
      localStorage.setItem(STORE, JSON.stringify(o));
    } catch {}
  }, [o, loaded, done]);

  const set = (fn: (o: Order) => void) =>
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

  const isPayment = step === STEPS.length;
  // analytics: how far people get in the form (form_step_1_design … form_step_5_review, form_step_6_payment)
  useEffect(() => {
    const name = isPayment ? "payment" : STEPS[step].label.toLowerCase().replace(/\W+/g, "_");
    track(`form_step_${step + 1}_${name}`, { theme: o.theme, design: o.theme });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per step reached, not on every keystroke
  }, [step, isPayment]);
  useEffect(() => {
    focus.current = isPayment ? "home" : STEPS[step].focus;
    post();
    // keep the current step's chip in sight on small screens
    const row = chips.current?.parentElement;
    const cur = chips.current?.querySelector<HTMLElement>('[aria-current="step"]');
    if (row && cur) {
      const r = row.getBoundingClientRect();
      const c = cur.getBoundingClientRect();
      row.scrollTo({ left: row.scrollLeft + c.left - r.left - r.width / 2 + c.width / 2, behavior: "smooth" });
    }
  }, [step, isPayment, post]);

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

  const total = STEPS.length + 1; // + payment
  // how far the customer may jump ahead: up to the first step with something missing
  const reach = useMemo(() => {
    const bad = STEPS.findIndex((s) => s.check(o));
    return bad === -1 ? STEPS.length : bad;
  }, [o]);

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
    // the form is the top of the order page, so the very top shows the step chips and the title
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [step]);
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
  /** what the payment step still needs, all in one message */
  const payGaps = useCallback(() => {
    const g: string[] = [];
    if (!o.customer.name.trim()) g.push("enter your name");
    if (o.customer.whatsapp.replace(/\D/g, "").length < 10) g.push("enter your 10-digit WhatsApp number");
    if (o.customer.email.trim() && !/^\S+@\S+\.\S+$/.test(o.customer.email.trim())) g.push("check your email address (or leave it empty)");
    if (!agree) g.push("tick the box to accept the refund, privacy & terms");
    if (!g.length) return null;
    return `Please ${g.length === 1 ? g[0] : `${g.slice(0, -1).join(", ")} and ${g[g.length - 1]}`}.`;
  }, [o.customer, agree]);
  /** a problem that isn't one box: show the message where they can see it */
  const say = (msg: string) => {
    setError(msg);
    window.setTimeout(() => root.current?.querySelector("[role=alert]")?.scrollIntoView({ block: "center", behavior: "smooth" }), 30);
  };
  const next = () => {
    const msg = STEPS[step].check(o);
    if (msg) return flag(msg);
    go(step + 1);
  };
  // the message goes away as soon as the gap is filled
  useEffect(() => {
    if (!error || failed || payNote.current) return;
    const now = isPayment ? payGaps() : STEPS[step].check(o);
    if (now !== error) setError(now ?? "");
  }, [o, error, failed, step, isPayment, payGaps]);

  const openPreview = () => {
    setSheetMounted(true);
    setSheet(true);
    window.setTimeout(post, 60);
  };
  const closePreview = useCallback(() => setSheet(false), []);

  /** Place order: make the order summary, email it and add the sheet row — all before the thank-you page */
  const submit = async () => {
    if (sending || paying) return;
    payNote.current = false;
    const all = [...STEPS.map((s) => s.check(o))].find(Boolean);
    if (all) return say(all);
    const gap = payGaps();
    if (gap) {
      setTried(true);
      return say(gap);
    }
    setError("");
    setFailed(false);
    let order: Order = { ...o, createdAt: new Date().toISOString(), payment: { ...o.payment, attachments: extras.map((x) => x.name) } };
    // paying online: the Razorpay window first — the order is placed once the payment is verified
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
      let pdf: Blob | null = null;
      try {
        pdf = await makeOrderPdf(orderPdfHtml(order, shot, extras));
      } catch {}
      const res = await fetch(ORDER_ENDPOINT, { method: "POST", body: JSON.stringify(await mailBody(order, shot, extras, pdf)) }).catch(() => null);
      const r = ((await res?.json().catch(() => null)) ?? {}) as { ok?: boolean; emailed?: boolean; error?: string };
      if (!res) throw new Error("No internet connection");
      if (!res.ok || !r.ok) throw new Error(r.error || "We couldn't send your order");
      try {
        localStorage.removeItem(STORE);
      } catch {}
      setDone({ order, shot, extras, emailed: r.emailed === true });
      window.scrollTo({ top: 0 });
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

  const waForm = useMemo(() => whatsappOrderUrl(WHATSAPP_TEMPLATE(themeById(o.theme)?.name)), [o.theme]);

  if (done) return <ThankYou order={done.order} shot={done.shot} extras={done.extras} emailed={done.emailed} topRef={top} />;

  const s = isPayment ? { title: "Payment", sub: "Pay online in a secure window — any UPI app, card or netbanking." } : STEPS[step];
  const labels = [...STEPS.map((x) => x.label), "Pay"];
  const started = !!(o.groom.name.trim() || o.bride.name.trim());

  return (
    <div ref={top} className="mx-auto max-w-6xl scroll-mt-20 px-4 pb-28 pt-6 sm:px-6 sm:pt-10 lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12 xl:gap-16">
      <div ref={root} data-form-root data-tried={tried || undefined} className="min-w-0 [overflow-anchor:none]">
        {/* WhatsApp alternative — on the first step only, so later steps stay focused */}
        {step === 0 && (
          <a href={waForm} target="_blank" rel="noopener noreferrer" className="mb-6 flex items-center gap-3 rounded-2xl border border-[#25D366]/50 bg-[#25D366]/10 px-4 py-3 transition hover:bg-[#25D366]/15 sm:gap-4 sm:px-5 sm:py-4">
            <WhatsAppIcon className="h-7 w-7 shrink-0 text-[#25D366] sm:h-8 sm:w-8" />
            <span className="font-serif text-base leading-snug text-ink sm:text-lg">
              <b className="font-medium">Prefer chatting?</b> Send details on WhatsApp — we&apos;ll fill the form.
            </span>
            <ArrowRight className="ml-auto h-5 w-5 shrink-0 text-[#25D366]" aria-hidden="true" />
          </a>
        )}

        {/* steps: tap any finished step to go back to it */}
        <nav aria-label="Order steps" className="-mx-4 mb-5 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
          <ol ref={chips} className="flex min-w-max items-center">
            {labels.map((l, i) => {
              const cur = i === step;
              const past = i < step;
              return (
                <li key={l} className="flex items-center">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    disabled={i > reach || cur}
                    aria-current={cur ? "step" : undefined}
                    aria-label={`Step ${i + 1}: ${l}`}
                    className={`glass-chip flex items-center gap-1.5 rounded-full py-1.5 pl-1.5 font-display text-[0.64rem] uppercase tracking-[0.14em] disabled:cursor-default ${cur ? "pr-3.5" : past ? "pr-1.5 sm:pr-3" : "pr-1.5 text-ink-soft sm:pr-3"}`}
                  >
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[0.62rem] ${cur ? "bg-ivory text-maroon" : past ? "bg-maroon text-ivory" : "bg-gold/20 text-ink-soft"}`}>{past ? <Check className="h-3 w-3" aria-hidden="true" /> : i + 1}</span>
                    <span className={cur ? "" : "max-sm:hidden"}>{l}</span>
                  </button>
                  {i < labels.length - 1 && <span className={`mx-1 h-px w-3 sm:w-4 ${i < step ? "bg-maroon/60" : "bg-gold/40"}`} aria-hidden="true" />}
                </li>
              );
            })}
          </ol>
        </nav>

        <div className="flex items-end justify-between gap-4">
          <h1 className={`font-script leading-tight text-maroon ${isPayment ? "text-[2.2rem] sm:text-[3.4rem]" : "text-[clamp(2.4rem,8.5vw,3.4rem)]"}`}>{s.title}</h1>
          <p className="mb-2 shrink-0 font-display text-[0.66rem] uppercase tracking-[0.16em] text-ink-soft max-sm:hidden">
            Step {step + 1} of {total} · <Price amount={amount(o)} className="text-maroon" />
          </p>
        </div>
        <p className={`mb-6 mt-3 font-serif text-lg leading-snug text-ink-soft ${isPayment ? "max-sm:hidden" : ""}`}>
          {s.sub}
          {!isPayment && step < 4 && <span className="lg:hidden"> Tap <b className="font-medium text-maroon">Preview</b> to see it.</span>}
        </p>

        {isPayment ? <Payment o={o} set={set} agree={agree} setAgree={setAgree} extras={extras} setExtras={setExtras} mail={mail} /> : STEPS[step].render({ o, set, go })}

        {error && (
          <div role="alert" className="mt-6 rounded-xl border border-maroon/30 bg-maroon/5 px-4 py-3 font-serif text-base text-maroon">
            {error}
            {failed && isPayment && (
              <a href={whatsappOrderUrl(orderWhatsapp(o))} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 font-medium text-[#1E9E55] underline underline-offset-2">
                <WhatsAppIcon className="h-4 w-4" /> Send my order on WhatsApp
              </a>
            )}
          </div>
        )}

        <div data-order-bar className="max-sm:glass-bar sticky bottom-0 z-30 -mx-4 mt-8 flex gap-2.5 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:gap-3 sm:p-0">
          {step > 0 && (
            <button type="button" onClick={() => go(step - 1)} className="btn-outline !px-4 sm:!px-6" aria-label="Back">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> <span className="max-sm:sr-only">Back</span>
            </button>
          )}
          {!isPayment && (
            <button type="button" onClick={openPreview} className="btn-outline relative !px-4 lg:hidden">
              <Eye className="h-4 w-4" aria-hidden="true" /> <span className="max-[359px]:sr-only">Preview</span>
              {started && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ivory bg-[#25D366]" aria-hidden="true" />}
            </button>
          )}
          {isPayment ? (
            <button type="button" onClick={submit} disabled={sending || paying} aria-busy={sending || paying} className="btn-primary flex-1 disabled:opacity-80">
              {sending || paying ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : !paid ? <ShieldCheck className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
              {paying ? "Waiting for payment…" : sending ? "Placing your order…" : !paid ? `Pay ${inr(amount(o))} & place order` : "Place order"}
            </button>
          ) : (
            <button type="button" onClick={next} className="btn-primary flex-1 !px-4">
              {step === STEPS.length - 1 ? "Go to payment" : "Continue"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        <p className="mt-4 text-center font-serif text-sm italic text-ink-soft">Your answers are saved on this device as you type.</p>
      </div>

      {/* the invitation, live */}
      <aside className="hidden lg:block" aria-label="Live preview">
        {wide && <PreviewPanel o={o} frameRef={frame} />}
      </aside>
      {!wide && sheetMounted && <PreviewSheet open={sheet} onClose={closePreview} frameRef={frame} />}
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

function ThankYou({ order, shot, extras, emailed, topRef }: { order: Order; shot: string; extras: Extra[]; emailed: boolean; topRef: React.RefObject<HTMLDivElement | null> }) {
  const wa = whatsappOrderUrl(orderWhatsapp(order));
  const [making, setMaking] = useState(false);
  const pdf = async () => {
    setMaking(true);
    await downloadOrderPdf(orderPdfHtml(order, shot, extras), pdfName(order)).catch(() => {});
    setMaking(false);
  };
  return (
    <div ref={topRef} className="mx-auto max-w-3xl scroll-mt-20 px-4 pb-28 pt-12 text-center sm:px-6">
      <p className="eyebrow">Order placed</p>
      <h1 className="mt-2 font-script text-[clamp(2.8rem,10vw,4rem)] leading-tight text-maroon">Thank you!</h1>
      <p className="mx-auto mt-3 max-w-xl font-serif text-xl text-ink-soft">
        Your order ID is <b className="select-all whitespace-nowrap text-ink">{order.id}</b>.
      </p>
      <div role="status" className="mx-auto mt-5 flex max-w-xl items-start justify-center gap-2 rounded-2xl border border-gold/40 bg-ivory px-4 py-3 text-left font-serif text-lg text-ink-soft">
        <Check className="mt-1 h-4 w-4 shrink-0 text-[#1E9E55]" aria-hidden="true" />
        <span>
          We&apos;ve received your order
          {emailed && order.customer.email ? (
            <>
              {" "}and emailed your confirmation with the order summary to <b className="text-ink">{order.customer.email}</b>
            </>
          ) : null}
          . Nothing more to do — we&apos;ll message you on WhatsApp.
        </span>
      </div>
      <ol className="mx-auto mt-8 max-w-md space-y-3 text-left font-serif text-lg text-ink">
        {[paidOnline(order) ? "Your payment is received — we confirm your order on WhatsApp within 24 hours." : "We verify your payment and confirm on WhatsApp within 24 hours.", "We design your invitation and send a private preview.", `Your final link${order.video ? " and video arrive" : " arrives"} within ${BUSINESS.deliveryDays} days.`].map((t, i) => (
          <li key={t} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-maroon font-display text-sm text-ivory">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
        <button type="button" onClick={pdf} disabled={making} className="btn-outline">
          {making ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />} Download order summary
        </button>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline !border-[#25D366]">
          <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Message us on WhatsApp
        </a>
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
      </div>
      <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 font-serif text-lg text-ink-soft hover:text-maroon">
        <InstagramIcon className="h-5 w-5 text-[#C13584]" /> Follow {BUSINESS.instagramHandle} on Instagram
      </a>
    </div>
  );
}
