"use client";

import type { ReactNode } from "react";
import { Check } from "lucide-react";
import WhatsAppIcon from "../WhatsAppIcon";
import { BUSINESS, whatsappOrderUrl } from "@/lib/site";
import type { Order } from "@/lib/order";

/** The small pieces the order form (OrderForm.tsx) and the details after payment (Details.tsx) are made of. */

export type SetOrder = (fn: (o: Order) => void) => void;

const inputCls =
  "glass-field w-full rounded-xl px-4 py-3 font-serif text-lg text-ink placeholder:text-ink-soft/45";

/** marks what can be left empty */
export function Optional({ children = "Optional" }: { children?: ReactNode }) {
  return <span className="shrink-0 font-serif text-[0.9rem] normal-case leading-none tracking-normal text-ink-soft">{children}</span>;
}

/**
 * A labelled field: a star when it must be filled, "Optional" when it can be left empty. `pv` names the part of the invitation it fills (home, events, venue, family):
 * focusing it scrolls the live preview there, so the customer sees their words land.
 */
export function Field({ label, hint, err = "Please fill this in", required, pv, className = "", children }: { label: string; hint?: string; err?: string; required?: boolean; pv?: string; className?: string; children: ReactNode }) {
  return (
    <label className={`of-field block ${className}`} data-pv={pv}>
      <span className="mb-1.5 flex items-baseline justify-between gap-2 font-display text-[0.7rem] uppercase tracking-[0.16em] text-gold-deep">
        <span>
          {label}
          {required && <span className="text-maroon"> *</span>}
        </span>
        {!required && <Optional />}
      </span>
      {children}
      <span className="of-err mt-1 hidden font-serif text-sm text-maroon">{err}</span>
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

export function Text({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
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

export function Area({ value, onChange, ...rest }: { value: string; onChange: (v: string) => void } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">) {
  return <textarea rows={3} {...rest} value={value} onChange={(e) => onChange(e.target.value)} className={`${inputCls} resize-y`} />;
}

export function Pills<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { v: T; label: ReactNode }[] }) {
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

export function Card({ title, note, children }: { title?: string; note?: string; children: ReactNode }) {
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

/** "Please fill in the bride's name and the wedding date." — exactly what is still empty, in the order of the boxes */
export function missing(fields: [string, string][], lead = "Please fill in "): string | null {
  const gaps = fields.filter(([v]) => !v.trim()).map(([, label]) => label);
  if (!gaps.length) return null;
  const list = gaps.length === 1 ? gaps[0] : `${gaps.slice(0, -1).join(", ")} and ${gaps[gaps.length - 1]}`;
  return lead ? `${lead}${list}.` : list;
}

/**
 * A WhatsApp link whose message holds the customer's names or details. The address on the page is only Softmond's number and
 * the message is added when it is tapped, so analytics (which notes the address of outgoing links) never sees it.
 */
export function PrivateChat({ message, className = "", icon = "h-5 w-5 shrink-0", children, ...rest }: { message: () => string; className?: string; icon?: string; children?: ReactNode; "aria-label"?: string }) {
  return (
    <a
      href={`https://wa.me/${BUSINESS.whatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(e) => {
        e.preventDefault();
        const url = whatsappOrderUrl(message());
        if (!window.open(url, "_blank")) window.location.href = url;
      }}
      {...rest}
    >
      <WhatsAppIcon className={icon} />
      {children}
    </a>
  );
}
