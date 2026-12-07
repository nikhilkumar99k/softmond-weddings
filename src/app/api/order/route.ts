import fs from "node:fs/promises";
import path from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import { emptyOrder, type Order } from "@/lib/order";
import { customerMail, ownerMail } from "@/lib/orderMail";
import { BUSINESS } from "@/lib/site";
import { themeById } from "@/lib/themes";

/**
 * POST /api/order — emails each order from the business Gmail.
 *
 * Settings (Vercel → Settings → Environment Variables; never in the code):
 *   GMAIL_APP_PASSWORD  the Gmail app password of the sending account (entered by the owner only)
 *   GMAIL_USER          optional — the sending Gmail address (default: BUSINESS.email)
 *   MAIL_DRY_RUN        local testing only — a folder: emails are written there as .eml files instead of sent
 *
 * GET /api/order tells the form whether email is switched on, so it can fall back to WhatsApp when it isn't.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const USER = process.env.GMAIL_USER || BUSINESS.email;
const PASS = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
const DRY = process.env.MAIL_DRY_RUN || "";
const ready = () => !!(PASS || DRY);

const MAX_BODY = 4_300_000; // Vercel accepts up to 4.5 MB per request
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

let transport: Transporter | null = null;
const mailer = () => (transport ??= DRY ? nodemailer.createTransport({ streamTransport: true, buffer: true }) : nodemailer.createTransport({ service: "gmail", auth: { user: USER, pass: PASS } }));

/* a little protection against double taps and bots (per server instance) */
const hits = new Map<string, number[]>();
function tooMany(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) return true;
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return false;
}

/** "data:image/jpeg;base64,…" → a file, only for the kinds we expect */
function file(dataUrl: unknown, name: string, kinds: RegExp, maxBytes: number) {
  if (typeof dataUrl !== "string") return null;
  const m = /^data:([a-z]+\/[a-z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m || !kinds.test(m[1])) return null;
  const content = Buffer.from(m[2], "base64");
  if (!content.length || content.length > maxBytes) return null;
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "application/pdf": "pdf" }[m[1]] ?? "bin";
  return { filename: `${name}.${ext}`, content, contentType: m[1] };
}

const str = (v: unknown, max = 600) => (typeof v === "string" ? v.slice(0, max) : "");

/** keep only the fields we know, as strings of sensible length */
function cleanOrder(raw: unknown): Order | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const base = emptyOrder();
  const person = (p: unknown) => {
    const x = (p ?? {}) as Record<string, unknown>;
    return { name: str(x.name, 80), nameHi: str(x.nameHi, 80), mother: str(x.mother, 120), father: str(x.father, 120), address: str(x.address, 200), city: str(x.city, 80) };
  };
  const cust = (r.customer ?? {}) as Record<string, unknown>;
  const pay = (r.payment ?? {}) as Record<string, unknown>;
  const o: Order = {
    ...base,
    id: str(r.id, 20),
    createdAt: str(r.createdAt, 40) || new Date().toISOString(),
    theme: (themeById(str(r.theme, 40))?.id ?? base.theme) as Order["theme"],
    color: str(r.color, 40),
    video: r.video === true,
    first: r.first === "bride" ? "bride" : "groom",
    groom: person(r.groom),
    bride: person(r.bride),
    grandparents: str(r.grandparents, 200),
    grandparentsOf: r.grandparentsOf === "bride" ? "bride" : "groom",
    grandparentsLate: r.grandparentsLate === true,
    events: (Array.isArray(r.events) ? r.events : []).slice(0, 8).map((e) => {
      const x = (e ?? {}) as Record<string, unknown>;
      return { name: str(x.name, 80), date: str(x.date, 10), time: str(x.time, 5), venue: str(x.venue, 120), venueAddress: str(x.venueAddress, 200), mapsLink: str(x.mapsLink, 300), note: str(x.note, 300) };
    }),
    hosts: str(r.hosts, 200),
    contacts: (Array.isArray(r.contacts) ? r.contacts : []).slice(0, 4).map((c) => ({ name: str((c as Record<string, unknown>)?.name, 80), phone: str((c as Record<string, unknown>)?.phone, 20) })),
    welcome: str(r.welcome, 400),
    elders: str(r.elders, 800),
    affection: str(r.affection, 400),
    language: (["en", "hi", "both", "pa"] as const).find((l) => l === r.language) ?? "both",
    invocation: (["ganesh", "bismillah", "ikonkar", "verse", "none"] as const).find((l) => l === r.invocation) ?? "ganesh",
    photosLink: "",
    notes: str(r.notes, 2000),
    customer: { name: str(cust.name, 80).trim(), email: str(cust.email, 120).trim(), whatsapp: str(cust.whatsapp, 20).trim() },
    payment: { utr: str(pay.utr, 40), screenshotName: str(pay.screenshotName, 120), attachments: (Array.isArray(pay.attachments) ? pay.attachments : []).slice(0, 5).map((a) => str(a, 120)) },
  };
  if (!/^SM-\d{6}-\d{4}$/.test(o.id)) return null;
  if (!o.customer.name || o.customer.whatsapp.replace(/\D/g, "").length < 10) return null;
  if (o.customer.email && !/^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[a-z]{2,}$/i.test(o.customer.email)) o.customer.email = "";
  if (!o.groom.name || !o.bride.name || !o.events.length) return null;
  return o;
}

/** same site only: the request must come from a page on this host */
function sameSite(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function GET() {
  return json({ ok: true, email: ready() });
}

export async function POST(req: Request) {
  if (!sameSite(req)) return json({ ok: false, error: "Not allowed" }, 403);
  if (!ready()) return json({ ok: false, emailed: false, error: "Email is not set up yet" }, 503);
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (tooMany(`ip:${ip}`, 6, 10 * 60_000)) return json({ ok: false, error: "Too many orders from this connection — please wait a few minutes" }, 429);

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ ok: false, error: "The files are too large — please remove an attachment" }, 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "Could not read the order" }, 400);
  }
  if (body.website) return json({ ok: true, emailed: true }); // a bot filled the hidden field — say yes, send nothing

  const o = cleanOrder(body.order);
  if (!o) return json({ ok: false, error: "Some order details are missing" }, 400);
  if (tooMany(`wa:${o.customer.whatsapp.replace(/\D/g, "")}`, 1, 2 * 60_000)) return json({ ok: false, error: "This order was just sent — please wait two minutes before sending again" }, 429);

  const pdf = file(body.pdf, `Softmond-order-${o.id}`, /^application\/pdf$/, 3_200_000);
  const shot = file(body.screenshot, `${o.id}-payment-screenshot`, /^image\/(jpeg|png|webp)$/, 1_500_000);
  const extras = (Array.isArray(body.attachments) ? body.attachments : [])
    .slice(0, 5)
    .map((a, i) => file((a as Record<string, unknown>)?.data, `${o.id}-attachment-${i + 1}`, /^image\/(jpeg|png|webp)$/, 1_500_000))
    .filter((f): f is NonNullable<typeof f> => !!f);

  const from = { name: BUSINESS.name, address: USER };
  const owner = ownerMail(o, [pdf, shot, ...extras].filter(Boolean).map((f) => f!.filename));
  const out: { owner: boolean; customer: boolean | null } = { owner: false, customer: o.customer.email ? false : null };
  try {
    const sent = await mailer().sendMail({
      from,
      to: BUSINESS.email,
      replyTo: o.customer.email || undefined,
      subject: owner.subject,
      html: owner.html,
      text: owner.text,
      attachments: [pdf, shot, ...extras].filter((f): f is NonNullable<typeof f> => !!f),
    });
    await keep(sent, `${o.id}-owner`);
    out.owner = true;
  } catch (e) {
    console.error("order email to owner failed", o.id, (e as Error).message);
    return json({ ok: false, emailed: false, error: "Could not send the order email" }, 502);
  }
  if (o.customer.email) {
    try {
      const c = customerMail(o);
      const sent = await mailer().sendMail({ from, to: o.customer.email, replyTo: BUSINESS.email, subject: c.subject, html: c.html, text: c.text, attachments: pdf ? [pdf] : [] });
      await keep(sent, `${o.id}-customer`);
      out.customer = true;
    } catch (e) {
      console.error("order email to customer failed", o.id, (e as Error).message);
    }
  }
  return json({ ok: true, emailed: true, ...out });
}

/** dry run: write the email as an .eml file to look at */
async function keep(info: { message?: unknown }, name: string) {
  if (!DRY || !Buffer.isBuffer(info.message)) return;
  await fs.mkdir(DRY, { recursive: true });
  await fs.writeFile(path.join(DRY, `${name}.eml`), info.message);
}
