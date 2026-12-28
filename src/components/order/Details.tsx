"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { Check, ChevronDown, Loader2, Plus, Trash2 } from "lucide-react";
import { Area, Card, Field, Optional, Pills, PrivateChat, Text, type SetOrder } from "./fields";
import { ORDER_ENDPOINT } from "@/lib/site";
import { track } from "@/lib/track";
import { makeOrderPdf } from "@/lib/pdf";
import { detailsAsk, detailsWhatsapp, emptyEvent, mainEvent, orderPdfHtml, slugFor, type Order, type OrderEvent, type OrderPerson } from "@/lib/order";

/**
 * What goes on the invitation, asked for after payment: parents, events, venues, contacts, language, blessing and photos.
 * Nothing here is compulsory. It is sent to /api/order as the same order with { details: true }, or on WhatsApp.
 */

/** shrink a phone photo to a light JPEG before sending */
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

export type Extra = { name: string; data: string };

export const pdfName = (o: Order) => `Softmond-Order-Summary-${o.id}.pdf`;

const asDataUrl = (b: Blob) => new Promise<string>((res, rej) => Object.assign(new FileReader(), { onload: (e: ProgressEvent<FileReader>) => res(String(e.target?.result)), onerror: rej }).readAsDataURL(b));

/** the order for the email: the PDF first, then the photos — as many as fit in one upload (about 4 MB) */
export async function mailBody(order: Order, extras: Extra[], pdf: Blob | null, details = false) {
  const LIMIT = 4_100_000;
  const body: { order: Order; details: boolean; website: string; pdf?: string; attachments: Extra[] } = { order, details, website: "", attachments: [] };
  let size = JSON.stringify(order).length + 2000;
  const room = (n: number) => (size + n <= LIMIT ? ((size += n), true) : false);
  if (pdf) {
    const d = await asDataUrl(pdf).catch(() => "");
    if (d && room(d.length)) body.pdf = d;
  }
  for (const x of extras) if (room(x.data.length + x.name.length)) body.attachments.push(x);
  return body;
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const shortDate = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "");

const secondName = (o: Order) => (o.language === "pa" ? "ਪੰਜਾਬੀ" : o.language === "en" ? "" : "हिंदी");

function PersonFields({ who, o, set }: { who: "groom" | "bride"; o: Order; set: SetOrder }) {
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
          <Field label={`Name in ${second}`} hint="We can write it for you" pv="home">
            <Text value={p.nameHi} onChange={up("nameHi")} placeholder={pa ? (isGroom ? "ਰੋਹਨ" : "ਅਨੰਨਿਆ") : isGroom ? "रोहन" : "अनन्या"} lang={pa ? "pa" : "hi"} autoComplete="off" />
          </Field>
        )}
        <Field label="Mother's name" pv="family">
          <Text value={p.mother} onChange={up("mother")} placeholder="Smt. …" autoCapitalize="words" autoComplete="off" />
        </Field>
        <Field label="Father's name" pv="family">
          <Text value={p.father} onChange={up("father")} placeholder="Shri …" autoCapitalize="words" autoComplete="off" />
        </Field>
        <Field label="City" pv="family">
          <Text value={p.city} onChange={up("city")} placeholder="e.g. Jaipur" autoCapitalize="words" autoComplete="off" />
        </Field>
        <Field label="Home address" hint="Shown under the name" pv="family">
          <Text value={p.address} onChange={up("address")} placeholder="House / area" autoComplete="off" />
        </Field>
      </div>
    </Card>
  );
}

/** One event. The four things every guest needs come first; address, map and a note fold away until wanted. */
function EventCard({ e, i, o, set, onRemove }: { e: OrderEvent; i: number; o: Order; set: SetOrder; onRemove: () => void }) {
  const up = (k: keyof OrderEvent) => (v: string) => set((x) => void (x.events[i][k] = v));
  const [more, setMore] = useState(!!(e.venueAddress || e.mapsLink || e.note));
  const [noTime, setNoTime] = useState(false);
  const quiet = "flex min-h-[44px] items-center font-serif text-base text-maroon underline decoration-gold/60 underline-offset-4";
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
          <button type="button" onClick={onRemove} className="mt-1 flex min-h-[44px] shrink-0 items-center gap-1 font-display text-xs uppercase tracking-[0.14em] text-ink-soft hover:text-maroon">
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Remove
          </button>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event name" required pv="events">
          <Text value={e.name} onChange={up("name")} placeholder="Haldi, Sangeet, Wedding…" list="event-names" autoCapitalize="words" autoComplete="off" />
        </Field>
        <div className="grid gap-4 min-[520px]:grid-cols-2 min-[520px]:gap-3">
          <Field label="Date" pv="events">
            <Text type="date" value={e.date} onChange={up("date")} min={today()} />
          </Field>
          {noTime ? (
            <div className="font-serif text-base leading-snug text-ink-soft">
              No time. Guests see only the date.
              <button type="button" onClick={() => setNoTime(false)} className={quiet}>
                Add time
              </button>
            </div>
          ) : (
            <div>
              <Field label="Time" pv="events">
                <Text type="time" value={e.time} onChange={up("time")} />
              </Field>
              {e.date && (
                <button
                  type="button"
                  onClick={() => {
                    up("time")("");
                    setNoTime(true);
                  }}
                  className={quiet}
                >
                  Skip time
                </button>
              )}
            </div>
          )}
        </div>
        <Field label="Venue name" pv="venue" className="sm:col-span-2">
          <Text value={e.venue} onChange={up("venue")} placeholder="Hotel / lawn / home" autoCapitalize="words" autoComplete="off" />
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
            <Plus className="h-4 w-4" aria-hidden="true" /> Address, map link & note
          </button>
        )}
      </div>
    </Card>
  );
}

/**
 * One folded part of the details. All of them can be skipped: "Skip" folds it and opens the next one, and it can be opened
 * again at any time. A tick shows once something in it is filled.
 */
function Part({ title, note, filled, preset, skipped, open, last, onToggle, onNext, children }: { title: string; note: string; filled: boolean; /** already has an answer that suits the design */ preset?: boolean; skipped: boolean; open: boolean; last?: boolean; onToggle: () => void; onNext: (skip: boolean) => void; children: ReactNode }) {
  const id = useId();
  return (
    <section className="ornate-card overflow-hidden !p-0">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={onToggle} className="flex w-full items-center gap-3 px-4 py-4 text-left sm:px-5">
        <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${filled ? "border-transparent bg-[#1E9E55] text-white" : "border-gold/50"}`}>{filled && <Check className="h-3.5 w-3.5" aria-label="Filled" />}</span>
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-xl leading-tight text-ink">{title}</span>
          <span className="block font-serif text-base leading-snug text-ink-soft">{note}</span>
        </span>
        {!filled && <Optional>{skipped ? "Skipped" : "Optional"}</Optional>}
        <ChevronDown className={`h-5 w-5 shrink-0 text-ink-soft transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div id={id} className="space-y-5 border-t border-gold/20 p-4 sm:p-6">
          {children}
          <div className="flex gap-2.5">
            {!preset && (
              <button type="button" onClick={() => onNext(true)} className="btn-outline flex-1 !px-4">
                {filled ? "Skip the rest" : "Skip"}
              </button>
            )}
            <button type="button" onClick={() => onNext(false)} className="btn-outline flex-1 !border-maroon/60 !px-4 !text-maroon">
              {preset ? "Keep these" : last ? "Done" : "Next"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

const QUICK_EVENTS = ["Haldi", "Mehendi", "Sangeet", "Engagement", "Reception"];

export function DetailsForm({ o, set, extras, setExtras, onSent, preview }: { o: Order; set: SetOrder; extras: Extra[]; setExtras: (e: Extra[]) => void; onSent: () => void; preview: ReactNode }) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);
  const parents = [o.groom, o.bride].some((p) => p.mother || p.father || p.city || p.address);
  const family = !!(o.hosts || o.welcome || o.elders || o.affection || o.grandparents || o.contacts.some((c) => c.phone || c.name));

  // each event card keeps its own key, so adding one above another doesn't mix up which boxes are folded away
  const [keys, setKeys] = useState(() => o.events.map((_, i) => i));
  const addEvent = (n: string) => {
    // the days before the wedding go above it, a reception below
    const at = n === "Reception" || n === "Other" ? o.events.length : mainEvent(o);
    set((x) => void x.events.splice(at, 0, emptyEvent(n === "Other" ? "" : n)));
    setKeys((k) => [...k.slice(0, at), Math.max(...k, 0) + 1, ...k.slice(at)]);
  };
  const removeEvent = (i: number) => {
    set((x) => void x.events.splice(i, 1));
    setKeys((k) => k.filter((_, j) => j !== i));
  };

  // one part open at a time; Skip and Next both go on to the one after it
  const [open, setOpen] = useState(0);
  const [skipped, setSkipped] = useState<number[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const part = (n: number) => ({
    open: open === n,
    skipped: skipped.includes(n),
    onToggle: () => setOpen(open === n ? -1 : n),
    onNext: (skip: boolean) => {
      setSkipped((s) => (skip ? [...s, n] : s.filter((x) => x !== n)));
      setOpen(n + 1);
      window.setTimeout(() => list.current?.children[Math.min(n + 1, 4)]?.scrollIntoView({ block: "start", behavior: "smooth" }), 40);
    },
  });

  const send = async () => {
    if (sending) return;
    if (!o.groom.name.trim() || !o.bride.name.trim()) return setError("Please keep both names filled in.");
    if (o.contacts.some((c) => c.phone && c.phone.replace(/\D/g, "").length < 10)) return setError("Please check the phone numbers on the invitation (10 digits).");
    setError("");
    setFailed(false);
    setSending(true);
    try {
      const order: Order = { ...o, payment: { ...o.payment, attachments: extras.map((x) => x.name) } };
      const pdf = await makeOrderPdf(orderPdfHtml(order, "", extras)).catch(() => null);
      const res = await fetch(ORDER_ENDPOINT, { method: "POST", body: JSON.stringify(await mailBody(order, extras, pdf, true)) }).catch(() => null);
      const r = ((await res?.json().catch(() => null)) ?? {}) as { ok?: boolean; error?: string };
      if (!res) throw new Error("No internet connection");
      if (!res.ok || !r.ok) throw new Error(r.error || "We couldn't send your details");
      track("order_details_sent", { theme: o.theme, design: o.theme, photos: extras.length });
      onSent();
    } catch (e) {
      setFailed(true);
      setError(`${(e as Error).message.replace(/\.$/, "")}. Nothing is lost: tap Send again, or send them on WhatsApp.`);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="text-left">
      <div ref={list} className="space-y-3 [&>*]:scroll-mt-24">
      <Part {...part(0)} title="Parents" note="Names and city, as they should appear" filled={parents}>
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
      </Part>

      <Part {...part(1)} title="Events & venues" note="Haldi, sangeet, wedding: date, time and place" filled={o.events.some((e) => e.venue.trim())}>
        {o.events.map((e, i) => (
          <EventCard key={keys[i] ?? `e${i}`} e={e} i={i} o={o} set={set} onRemove={() => removeEvent(i)} />
        ))}
        <datalist id="event-names">
          {["Haldi", "Mehendi", "Haldi · Mehendi", "Sangeet", "Ring Ceremony", "Engagement", "Tilak", "Wedding", "Reception", "Nikah", "Walima", "Anand Karaj", "Cocktail"].map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
        {o.events.length < 6 && (
          <div>
            <p className="mb-2 font-serif text-base text-ink-soft">Add another event</p>
            <div className="flex flex-wrap gap-2">
              {[...QUICK_EVENTS.filter((n) => !o.events.some((e) => e.name.toLowerCase().includes(n.toLowerCase()))), "Other"].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => addEvent(n)}
                  className="glass-chip flex min-h-[44px] items-center gap-1.5 rounded-full px-4 font-serif text-base"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> {n}
                </button>
              ))}
            </div>
          </div>
        )}
      </Part>

      <Part {...part(2)} title="Family & phone numbers" note="Whom guests can call, and who invites them" filled={family}>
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
        <Card title="Relatives">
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
        <Card title="Blessings of grandparents">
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
      </Part>

      <Part {...part(3)} preset title="Language & blessing" note="We've set these to suit your design" filled>
        <Card title="Language">
          <Pills value={o.language} onChange={(v) => set((x) => void (x.language = v))} options={[{ v: "both", label: "English + हिंदी" }, { v: "pa", label: "English + ਪੰਜਾਬੀ" }, { v: "en", label: "English only" }, { v: "hi", label: "हिंदी only" }]} />
        </Card>
        <Card title="Blessing at the top">
          <Pills value={o.invocation} onChange={(v) => set((x) => void (x.invocation = v))} options={[{ v: "ganesh", label: "॥ श्री गणेशाय नमः ॥" }, { v: "bismillah", label: "Bismillah" }, { v: "ikonkar", label: "ੴ Ik Onkar" }, { v: "verse", label: "Bible verse" }, { v: "none", label: "None" }]} />
        </Card>
      </Part>

      <Part {...part(4)} last title="Photos & notes" note="Up to 5 pictures, or anything we should know" filled={extras.length > 0 || !!o.notes.trim()}>
        <p className="font-serif text-base text-ink-soft">Couple photos, a card you like, a family list: up to 5 images. More photos? Send them on WhatsApp.</p>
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
        <Field label="Notes for us">
          <Area value={o.notes} onChange={(v) => set((x) => void (x.notes = v))} placeholder="Colours, wording, a special line for guests…" />
        </Field>
      </Part>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-xl border border-maroon/30 bg-maroon/5 px-4 py-3 font-serif text-base text-maroon">
          {error}
          {failed && (
            <PrivateChat message={() => detailsWhatsapp(o)} icon="h-4 w-4" className="mt-2 flex items-center gap-2 font-medium text-[#1E9E55] underline underline-offset-2">
              Send my details on WhatsApp
            </PrivateChat>
          )}
        </div>
      )}

      <div data-order-bar data-place="details" className="max-sm:glass-bar sticky bottom-0 z-30 -mx-4 !mt-6 flex gap-2.5 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 sm:static sm:mx-0 sm:gap-3 sm:p-0">
        <PrivateChat message={() => detailsAsk(o)} aria-label="Send the details on WhatsApp" className="btn-outline !border-[#25D366]/70 !px-4 [&>svg]:text-[#25D366]">
          <span className="max-sm:sr-only">On WhatsApp</span>
        </PrivateChat>
        {preview}
        <button type="button" onClick={send} disabled={sending} aria-busy={sending} className="btn-primary flex-1 !px-4 disabled:opacity-80">
          {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
          {sending ? "Sending…" : "Send details"}
        </button>
      </div>
    </div>
  );
}
