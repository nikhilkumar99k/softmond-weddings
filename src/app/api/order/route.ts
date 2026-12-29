import fs from "node:fs/promises";
import path from "node:path";
import nodemailer, { type Transporter } from "nodemailer";
import { clientIp, json, sameSite, tooMany } from "@/lib/api";
import { emptyOrder, isEmail, type Order } from "@/lib/order";
import { customerMail, detailsMail } from "@/lib/orderMail";
import { orderRow } from "@/lib/orderSheet";
import { checkPayment } from "@/lib/razorpay";
import { BUSINESS } from "@/lib/site";
import { themeById } from "@/lib/themes";

/**
 * POST /api/order — emails each order from the business Gmail.
 *
 * Settings (Vercel → Settings → Environment Variables; never in the code):
 *   GMAIL_APP_PASSWORD  the Gmail app password of the sending account (entered by the owner only)
 *   GMAIL_USER          optional — the sending Gmail address (default: BUSINESS.email)
 *   SHEET_WEBHOOK_URL   optional — the Google Sheet script's /exec URL (apps-script/Sheet.gs): every order is added as a row
 *   MAIL_DRY_RUN        local testing only — a folder: emails are written there as .eml files instead of sent
 *   RAZORPAY_*          online payments — see src/lib/razorpay.ts. An order paid online is checked with Razorpay first.
 *
 * An order needs only its ID, the couple's names, a WhatsApp number, one event and a verified payment. The rest (parents,
 * venues, contacts, photos) comes afterwards: the same order again with { details: true } and the same payment, which is
 * emailed as "Details for your order" and added to the sheet as a second row with the same Order ID.
 *
 * GET /api/order tells the form whether email is switched on, so it can fall back to WhatsApp when it isn't.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const USER = process.env.GMAIL_USER || BUSINESS.email;
const PASS = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
const DRY = process.env.MAIL_DRY_RUN || "";
/** every order email is blind-copied to these */
const BCC = ["guptanikku514@gmail.com", BUSINESS.email];
const SHEET = process.env.SHEET_WEBHOOK_URL || "";
const mailReady = () => !!(PASS || DRY);
const ready = () => mailReady() || !!SHEET;

const MAX_BODY = 4_300_000; // Vercel accepts up to 4.5 MB per request

let transport: Transporter | null = null;
const mailer = () => (transport ??= DRY ? nodemailer.createTransport({ streamTransport: true, buffer: true }) : nodemailer.createTransport({ service: "gmail", auth: { user: USER, pass: PASS } }));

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
  const rz = (pay.razorpay ?? null) as Record<string, unknown> | null;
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
    // it began as part of a link, so anyone could have written it: plain labels only, and nothing a sheet could read as a formula
    source: str(r.source, 400).replace(/[^\p{L}\p{N} _.,/|:()-]/gu, "").replace(/^[^\p{L}\p{N}]+/u, ""),
    payment: { utr: str(pay.utr, 40), screenshotName: str(pay.screenshotName, 120), attachments: (Array.isArray(pay.attachments) ? pay.attachments : []).slice(0, 5).map((a) => str(a, 120)), ...(rz ? { razorpay: { orderId: str(rz.orderId, 60), paymentId: str(rz.paymentId, 60), signature: str(rz.signature, 100) } } : {}) },
  };
  if (!/^SM-\d{6}-\d{4}$/.test(o.id)) return null;
  if (!o.customer.name || o.customer.whatsapp.replace(/\D/g, "").length < 10) return null;
  // the form asks for the email before payment; if one still arrives without it, a paid order is kept and goes to Softmond alone
  if (o.customer.email && !isEmail(o.customer.email)) o.customer.email = "";
  if (!o.groom.name || !o.bride.name || !o.events.length) return null;
  return o;
}

export async function GET() {
  return json({ ok: true, email: mailReady(), sheet: !!SHEET, ready: ready() });
}

export async function POST(req: Request) {
  if (!sameSite(req)) return json({ ok: false, error: "Not allowed" }, 403);
  if (!ready()) return json({ ok: false, emailed: false, error: "Orders are not set up yet" }, 503);
  if (tooMany(`ip:${clientIp(req)}`, 6, 10 * 60_000)) return json({ ok: false, error: "Too many orders from this connection — please wait a few minutes" }, 429);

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
  const details = body.details === true;
  if (details && tooMany(`details:${o.id}`, 4, 10 * 60_000)) return json({ ok: false, error: "These details were just sent — please wait a few minutes" }, 429);
  if (!details && tooMany(`wa:${o.customer.whatsapp.replace(/\D/g, "")}`, 1, 2 * 60_000)) return json({ ok: false, error: "This order was just sent — please wait two minutes before sending again" }, 429);
  // every order is paid online: the payment must check out with Razorpay before the order is accepted
  if (!o.payment.razorpay) return json({ ok: false, error: "Please pay online first" }, 400);
  const paid = await checkPayment(o);
  if (paid === "bad") return json({ ok: false, error: `We couldn't verify your online payment${o.payment.razorpay?.paymentId ? ` (${o.payment.razorpay.paymentId})` : ""} — please message us on WhatsApp` }, 400);

  const pdf = file(body.pdf, `Softmond-Order-Summary-${o.id}`, /^application\/pdf$/, 3_200_000);
  const shot = file(body.screenshot, `${o.id}-payment-screenshot`, /^image\/(jpeg|png|webp)$/, 1_500_000);
  const extras = (Array.isArray(body.attachments) ? body.attachments : [])
    .slice(0, 5)
    .map((a, i) => file((a as Record<string, unknown>)?.data, `${o.id}-attachment-${i + 1}`, /^image\/(jpeg|png|webp)$/, 1_500_000))
    .filter((f): f is NonNullable<typeof f> => !!f);

  const files = [pdf, shot, ...extras].filter((f): f is NonNullable<typeof f> => !!f);
  let emailed = false;
  if (mailReady()) {
    // one email: to the customer, with the order PDF, payment screenshot and attachments — Softmond gets it as a blind copy
    const from = { name: BUSINESS.name, address: USER };
    const to = o.customer.email || BUSINESS.email;
    const bcc = BCC.filter((x) => x.toLowerCase() !== to.toLowerCase());
    const mail = details ? detailsMail(o) : customerMail(o);
    try {
      const sent = await mailer().sendMail({
        from,
        to,
        bcc,
        replyTo: BUSINESS.email,
        subject: o.customer.email ? mail.subject : `[No customer email] ${mail.subject}`,
        html: mail.html,
        text: mail.text,
        attachments: files,
      });
      await keep(sent, details ? `${o.id}-details` : o.id);
      emailed = true;
    } catch (e) {
      console.error(details ? "details email failed" : "order email failed", o.id, (e as Error).message);
    }
  }
  // every order also becomes a row in the Google Sheet (even if the email failed)
  const saved = await saveRow(orderRow(o, { emailed, files: files.map((f) => f.filename), paid, details }));
  if (!emailed && !saved) return json({ ok: false, emailed: false, error: details ? "Could not send the details" : "Could not send the order" }, 502);
  return json({ ok: true, emailed, saved, customer: emailed && !!o.customer.email });
}

/** add the order to the Google Sheet; never holds up the order for long */
async function saveRow(row: Record<string, string | number>) {
  if (!SHEET) return false;
  if (DRY) {
    await fs.mkdir(DRY, { recursive: true });
    await fs.writeFile(path.join(DRY, `${row["Order ID"]}${row["Amount (₹)"] === "" ? "-details" : ""}-row.json`), JSON.stringify(row, null, 2));
  }
  try {
    const res = await fetch(SHEET, { method: "POST", body: JSON.stringify(row), headers: { "content-type": "text/plain" }, redirect: "follow", signal: AbortSignal.timeout(15_000) });
    const r = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!r.ok) console.error("sheet row failed", row["Order ID"], r.error ?? res.status);
    return !!r.ok;
  } catch (e) {
    console.error("sheet row failed", row["Order ID"], (e as Error).message);
    return false;
  }
}

/** dry run: write the email as an .eml file to look at */
async function keep(info: { message?: unknown }, name: string) {
  if (!DRY || !Buffer.isBuffer(info.message)) return;
  await fs.mkdir(DRY, { recursive: true });
  await fs.writeFile(path.join(DRY, `${name}.eml`), info.message);
}
