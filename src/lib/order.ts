import { BUSINESS, inr } from "./site";
import { colorOf, themeById } from "./themes";
import type { ThemeId } from "./types";

/** Everything the order form collects. Sent as JSON to the Apps Script (and downloaded in test mode). */
export type OrderPerson = { name: string; nameHi: string; mother: string; father: string; address: string; city: string };
export type OrderEvent = { name: string; date: string; time: string; venue: string; venueAddress: string; mapsLink: string; note: string };

export type Order = {
  id: string;
  createdAt: string;
  theme: ThemeId;
  /** colour option of the theme */
  color: string;
  video: boolean;
  first: "groom" | "bride";
  groom: OrderPerson;
  bride: OrderPerson;
  grandparents: string;
  grandparentsOf: "groom" | "bride";
  grandparentsLate: boolean;
  events: OrderEvent[];
  hosts: string;
  contacts: { name: string; phone: string }[];
  welcome: string;
  elders: string;
  affection: string;
  language: "en" | "hi" | "both" | "pa";
  invocation: "ganesh" | "bismillah" | "ikonkar" | "verse" | "none";
  photosLink: string;
  notes: string;
  customer: { name: string; email: string; whatsapp: string };
  /** the ad or site that brought them (lib/source.ts): for the order sheet only, never shown to the customer */
  source?: string;
  payment: {
    utr: string;
    screenshotName: string;
    shotHash?: string;
    attachments?: string[];
    /** paid online with Razorpay (instead of a UPI screenshot) — checked again on the server when the order is placed */
    razorpay?: { orderId: string; paymentId: string; signature: string };
  };
};

/** paid online through Razorpay */
export const paidOnline = (o: Order) => !!o.payment.razorpay?.paymentId;

export const emptyPerson = (): OrderPerson => ({ name: "", nameHi: "", mother: "", father: "", address: "", city: "" });
export const emptyEvent = (name = ""): OrderEvent => ({ name, date: "", time: "", venue: "", venueAddress: "", mapsLink: "", note: "" });

export function emptyOrder(theme: ThemeId = "royal-palace", video = false): Order {
  return {
    id: "",
    createdAt: "",
    theme,
    color: themeById(theme)?.colors[0].id ?? "",
    video,
    first: "groom",
    groom: emptyPerson(),
    bride: emptyPerson(),
    grandparents: "",
    grandparentsOf: "groom",
    grandparentsLate: false,
    events: [emptyEvent("Wedding")], // the wedding day; the other events come with the details, after payment
    hosts: "",
    contacts: [{ name: "", phone: "" }],
    welcome: "",
    elders: "",
    affection: "",
    language: "both",
    invocation: "ganesh",
    photosLink: "",
    notes: "",
    customer: { name: "", email: "", whatsapp: "" },
    payment: { utr: "", screenshotName: "" },
  };
}

export const amount = (o: Pick<Order, "video">) => BUSINESS.priceSite + (o.video ? BUSINESS.priceVideo : 0);

/** "SM-260105-4821" */
export function newOrderId() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `SM-${ymd}-${Math.floor(1000 + Math.random() * 9000)}`;
}

/** what the wedding itself is called in each faith's invitation */
const MAIN_EVENTS: Partial<Record<Order["invocation"], string>> = { bismillah: "Nikah", ikonkar: "Anand Karaj" };
const mainName = (o: Pick<Order, "invocation">) => MAIN_EVENTS[o.invocation] ?? "Wedding";
/** which of the events is the wedding itself: the one the form's first step asks the date of */
export function mainEvent(o: Pick<Order, "events">) {
  const i = o.events.findIndex((e) => /wedding|nikah|anand|vivah|shaadi|shadi|phere|matrimony|muhurtha?m/i.test(e.name));
  return i < 0 ? Math.max(0, o.events.length - 1) : i;
}
export const weddingDate = (o: Pick<Order, "events">) => o.events[mainEvent(o)]?.date ?? "";
/** keeps the wedding's own name right for the chosen blessing, unless the customer named it themselves */
export function nameMainEvent(o: Order) {
  const e = o.events[mainEvent(o)];
  if (e && ["", "Wedding", ...Object.values(MAIN_EVENTS)].includes(e.name.trim())) e.name = mainName(o);
}
/** "Rohan & Ananya": who we write to (the form doesn't ask for a separate customer name) */
export const coupleNames = (o: Order) => (o.first === "groom" ? [o.groom.name, o.bride.name] : [o.bride.name, o.groom.name]).map((n) => n.trim()).filter(Boolean).join(" & ").slice(0, 80);
/** a new order has only the names, the number and the date; the rest (parents, venues, photos…) comes after payment */
export const detailsPending = (o: Order) => !o.events.some((e) => e.venue.trim()) && !(o.groom.mother || o.groom.father || o.bride.mother || o.bride.father || o.contacts.some((c) => c.phone.trim()));

const slugPart = (s: string) => s.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z0-9]/g, "") ?? "";
/** "/rohan-weds-ananya" from the names in the chosen order */
export function slugFor(o: Order) {
  const [a, b] = o.first === "groom" ? [o.groom.name, o.bride.name] : [o.bride.name, o.groom.name];
  const s = [slugPart(a), slugPart(b)];
  return s[0] && s[1] ? `${s[0]}-weds-${s[1]}` : "your-names";
}

/** UPI deep link — the UPI id is written plainly (some apps reject an encoded "@") */
/** the UPI payment details, amount filled in — shared by every app link and the QR */
const upiQuery = (o: Order) =>
  `pa=${BUSINESS.upi}&pn=${encodeURIComponent(BUSINESS.upiName)}&am=${amount(o)}.00&cu=INR&tn=${encodeURIComponent(`${o.id} wedding invitation`)}&tr=${encodeURIComponent(o.id)}`;

export function upiLink(o: Order) {
  return `upi://pay?${upiQuery(o)}`;
}

export type UpiApp = { id: string; name: string; color: string; android?: string; ios?: string };
/** The popular UPI apps. Android opens the exact app (or its Play Store page); iPhone uses each app's own link. */
export const UPI_APPS: UpiApp[] = [
  { id: "phonepe", name: "PhonePe", color: "#5F259F", android: "com.phonepe.app", ios: "phonepe://pay" },
  { id: "gpay", name: "Google Pay", color: "#1A73E8", android: "com.google.android.apps.nbu.paisa.user", ios: "gpay://upi/pay" },
  { id: "paytm", name: "Paytm", color: "#00BAF2", android: "net.one97.paytm", ios: "paytmmp://pay" },
  { id: "cred", name: "CRED", color: "#111111", android: "com.dreamplug.androidapp" },
  { id: "amazonpay", name: "Amazon Pay", color: "#232F3E", android: "in.amazon.mShop.android.shopping" },
  { id: "bhim", name: "BHIM", color: "#F47920", android: "in.org.npci.upiapp" },
  { id: "other", name: "Other UPI", color: "#5B5B5B" },
];

/**
 * How the amount is passed to the app:
 *  fixed    → am=449             (amount locked)
 *  editable → am=449 & mam=1     (₹449 filled in, customer can change it)
 *  none     → no amount          (customer types it)
 */
export function upiAppLink(o: Order, app: UpiApp, ios: boolean) {
  const q = upiQuery(o);
  if (ios) return app.ios ? `${app.ios}?${q}` : `upi://pay?${q}`;
  return app.android ? `intent://pay?${q}#Intent;scheme=upi;package=${app.android};end` : `upi://pay?${q}`;
}

const fmtDate = (d: string) => (d ? new Date(`${d}T12:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : "—");
const fmtTime = (t: string) => {
  if (!t) return "—";
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

const person = (label: string, p: OrderPerson): [string, string][] => [
  [`${label}`, `${p.name}${p.nameHi ? ` (${p.nameHi})` : ""}`],
  [`${label}'s parents`, [p.mother, p.father].filter(Boolean).join(" & ") || "—"],
  [`${label}'s address`, [p.address, p.city].filter(Boolean).join(", ") || "—"],
];

export { fmtDate as longDate };

/** what counts as an email address: the form and the server use the same rule, so an address the form accepts is never dropped */
export const EMAIL_PATTERN = '[^\\s@<>\\(\\),;:"]+@[^\\s@<>\\(\\),;:"]+\\.[A-Za-z]{2,}';
export const isEmail = (v: string) => new RegExp(`^(?:${EMAIL_PATTERN})$`).test(v);

/** The order as labelled sections, without the answers still to come: used in the emails, the PDF and the WhatsApp message. */
export function summary(o: Order): { title: string; rows: [string, string][] }[] {
  const theme = themeById(o.theme);
  const all: { title: string; rows: [string, string][] }[] = [
    {
      title: "Order",
      rows: [
        ["Order ID", o.id || "(given at payment)"],
        ["Theme", theme?.name ?? o.theme],
        ["Colour", (theme && colorOf(theme, o.color).name) || "—"],
        ["Plan", o.video ? `Website + video — ${inr(amount(o))}` : `Website — ${inr(amount(o))}`],
        ["Page address", `wedding-invitation.softmond.com/${slugFor(o)}`],
      ],
    },
    {
      title: "Couple & families",
      rows: [
        ["Names shown as", o.first === "groom" ? `${o.groom.name} weds ${o.bride.name}` : `${o.bride.name} weds ${o.groom.name}`],
        ...person("Groom", o.groom),
        ...person("Bride", o.bride),
        ["Blessings of", o.grandparents ? `${o.grandparents} (${o.grandparentsOf === "groom" ? "groom's" : "bride's"} grandparents${o.grandparentsLate ? ", late" : ""})` : "—"],
      ],
    },
    {
      title: "Events",
      rows: o.events.map((e, i): [string, string] => [
        `${i + 1}. ${e.name || "Event"}`,
        [e.date && fmtDate(e.date), e.time && `${fmtTime(e.time)} onwards`, [e.venue, e.venueAddress].filter(Boolean).join(", "), e.mapsLink, e.note].filter(Boolean).join(" · "),
      ]),
    },
    {
      title: "Family & contacts",
      rows: [
        ["Lovingly invited by", o.hosts || "—"],
        ["Contacts on the invitation", o.contacts.filter((c) => c.name || c.phone).map((c) => `${c.name} ${c.phone}`).join(", ") || "—"],
        ["Eager to welcome you", o.welcome || "—"],
        ["Awaiting your presence", o.elders || "—"],
        ["With affection", o.affection || "—"],
      ],
    },
    {
      title: "Style",
      rows: [
        ["Language", { en: "English only", hi: "Hindi", both: "English + Hindi switch", pa: "English + Punjabi switch" }[o.language]],
        ["Blessing at the top", { ganesh: "Shri Ganeshaya Namah", bismillah: "Bismillah", ikonkar: "Ik Onkar (ੴ)", verse: "Bible verse", none: "None" }[o.invocation]],
        ["Notes", o.notes || "—"],
      ],
    },
    {
      title: "Customer & payment",
      rows: [
        ["Name", o.customer.name || "—"],
        ["Email", o.customer.email || "—"],
        ["WhatsApp", o.customer.whatsapp || "—"],
        ...(paidOnline(o)
          ? ([["Paid online", `${inr(amount(o))} · Razorpay payment ${o.payment.razorpay!.paymentId}`]] as [string, string][])
          : ([["Paid to", `${BUSINESS.upi} · ${inr(amount(o))}`], ["Screenshot", o.payment.screenshotName || "—"]] as [string, string][])),
        ["Other attachments", o.payment.attachments?.length ? o.payment.attachments.join(", ") : "—"],
      ],
    },
  ];
  return all.map((s) => ({ ...s, rows: s.rows.filter(([, v]) => v && v !== "—") })).filter((s) => s.rows.length);
}

/** the message from the home and ad pages, before a design is chosen */
export const WHATSAPP_ASK = "Hi Softmond! I'd like to order a wedding invitation website. Please share the details.";

/** The message a customer can send instead of the form: the same few answers the form's first step asks for */
export const WHATSAPP_TEMPLATE = (themeName = "") =>
  `Hi Softmond! I'd like to order a wedding invitation website${themeName ? ` (${themeName})` : ""}.

Groom's name:
Bride's name:
Wedding date:

Please send me the payment link.`;

/** the same from inside the form, with whatever is filled in so far */
export function orderAsk(o: Order) {
  const t = themeById(o.theme);
  return `Hi Softmond! I'd like to order a wedding invitation website${t ? ` (${t.name}, ${colorOf(t, o.color).name})` : ""}${o.video ? " with the video" : ""}.

Groom's name: ${o.groom.name.trim()}
Bride's name: ${o.bride.name.trim()}
Wedding date: ${weddingDate(o) ? fmtDate(weddingDate(o)) : ""}

Please send me the payment link.`;
}

/** after payment, the details on WhatsApp instead of the form */
export const detailsAsk = (o: Order) =>
  `Hi Softmond! Details for my order *${o.id}* (${coupleNames(o)}):

Groom's parents and city:
Bride's parents and city:
Events (name, date, time, venue):
Contact numbers to show:

I'll send our photos here too.`;

/** the filled-in details as one WhatsApp message, when they couldn't be sent from the page */
export const detailsWhatsapp = (o: Order) =>
  `Hi Softmond! Details for my order *${o.id}*:\n\n${summary(o)
    .filter((s) => s.title !== "Order" && s.title !== "Customer & payment")
    .map((s) => `*${s.title}*\n${s.rows.map(([k, v]) => `${k}: ${v}`).join("\n")}`)
    .join("\n\n")}`;

/** The WhatsApp message that opens after ordering */
export const orderWhatsapp = (o: Order) =>
  `Hi ${BUSINESS.name}!\nMy order ID is *${o.id}*.\nDesign: ${themeById(o.theme)?.name ?? o.theme}${o.video ? " + video" : ""} · ${inr(amount(o))}\nCouple: ${o.first === "groom" ? `${o.groom.name} weds ${o.bride.name}` : `${o.bride.name} weds ${o.groom.name}`}\n${paidOnline(o) ? `Paid online · payment ID ${o.payment.razorpay!.paymentId}` : "I'm sending my order summary and payment screenshot here."}`;

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * The order as a Softmond letterhead document. `downloadOrderPdf` (src/lib/pdf.ts) lays the `.blk` blocks
 * out on A4 sheets, each with the letterhead (`#sheet-head`) and footer (`#sheet-foot`), and never cuts a block.
 */
export function orderPdfHtml(o: Order, screenshot: string, extras: { name: string; data: string }[]) {
  const theme = themeById(o.theme);
  const couple = o.first === "groom" ? [o.groom.name, o.bride.name] : [o.bride.name, o.groom.name];
  const when = new Date(o.createdAt || Date.now()).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit" });
  const row = ([k, v]: [string, string]) => `<div class="row"><span class="k">${esc(k)}</span><span class="v">${esc(v || "—").replace(/\n/g, "<br>")}</span></div>`;
  const section = (title: string, rows: [string, string][]) =>
    rows.length ? `<section class="blk"><h2><i></i>${esc(title)}<i></i></h2>${rows.map(row).join("")}</section>` : "";
  // numbered circles as tiny SVGs: the PDF renderer centres SVG text exactly (HTML text sits a little low)
  const dot = (n: number, solid = false) =>
    `<svg class="dot" width="${solid ? 26 : 20}" height="${solid ? 26 : 20}" viewBox="0 0 26 26"><circle cx="13" cy="13" r="12" fill="${solid ? "#212D4A" : "none"}" stroke="#212D4A" stroke-width="${solid ? 0 : 1.3}"/><text x="13" y="17.6" text-anchor="middle" font-family="Arial,sans-serif" font-size="${solid ? 12.5 : 13}" fill="${solid ? "#ECDDBC" : "#212D4A"}">${n}</text></svg>`;
  const parts = summary(o);
  const get = (t: string) => parts.find((p) => p.title === t)?.rows ?? [];
  const events = o.events
    .map(
      (e, n) => `<div class="ev">${dot(n + 1, true)}<div><p class="evt">${esc(e.name || "Event")}</p>
      ${e.date || e.time ? `<p>${esc([e.date && fmtDate(e.date), e.time && `${fmtTime(e.time)} onwards`].filter(Boolean).join(" · "))}</p>` : ""}
      ${e.venue || e.venueAddress ? `<p>${esc([e.venue, e.venueAddress].filter(Boolean).join(", "))}</p>` : ""}
      ${e.mapsLink ? `<p class="lnk">${esc(e.mapsLink)}</p>` : ""}${e.note ? `<p class="note">${esc(e.note)}</p>` : ""}</div></div>`,
    )
    .join("");
  const pics = extras.map((x) => `<figure class="blk half"><div class="frame"><img src="${x.data}"></div><figcaption>${esc(x.name)}</figcaption></figure>`).join("");

  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(o.id)} · ${esc(BUSINESS.name)}</title><style>
*{box-sizing:border-box;margin:0;padding:0}
:root{--ink:#1B2134;--soft:#5C6274;--navy:#212D4A;--gold:#BF9A5C;--gold2:#E6D6B4;--goldd:#80602E;--goldl:#ECDDBC;--paper:#F9F5EF;--blush:#F0DED6;
  --serif:var(--font-serif),var(--font-deva),var(--font-guru),Georgia,serif;--script:var(--font-script-s),var(--font-script),"Snell Roundhand",cursive;--sans:var(--font-display),"Helvetica Neue",Arial,sans-serif}
body{background:#fff;color:var(--ink);font-family:var(--serif);font-size:14px;line-height:1.45}
.sheet{width:794px;height:1123px;position:relative;background:radial-gradient(560px 420px at 0 0,rgba(240,222,214,.75),rgba(240,222,214,0) 70%),radial-gradient(520px 420px at 100% 100%,rgba(240,222,214,.5),rgba(240,222,214,0) 70%),url(/site/paper.svg) 0 0/420px 420px,var(--paper);padding:34px 50px 0;display:flex;flex-direction:column;overflow:hidden}
.sheet::before{content:"";position:absolute;inset:16px;border:1.5px solid var(--gold);pointer-events:none}
.sheet::after{content:"";position:absolute;inset:21px;border:.75px solid var(--gold2);pointer-events:none}
.corner{position:absolute;width:30px;height:30px;border:0 solid var(--gold)}.corner::after{content:"";position:absolute;width:21px;height:21px;border:0 solid var(--gold)}
.corner.tl{top:27px;left:27px;border-top-width:1.3px;border-left-width:1.3px;border-top-left-radius:8px}.corner.tl::after{top:4px;left:4px;border-top-width:1px;border-left-width:1px;border-top-left-radius:5px}.corner.tr{top:27px;right:27px;border-top-width:1.3px;border-right-width:1.3px;border-top-right-radius:8px}.corner.tr::after{top:4px;right:4px;border-top-width:1px;border-right-width:1px;border-top-right-radius:5px}.corner.bl{bottom:27px;left:27px;border-bottom-width:1.3px;border-left-width:1.3px;border-bottom-left-radius:8px}.corner.bl::after{bottom:4px;left:4px;border-bottom-width:1px;border-left-width:1px;border-bottom-left-radius:5px}.corner.br{bottom:27px;right:27px;border-bottom-width:1.3px;border-right-width:1.3px;border-bottom-right-radius:8px}.corner.br::after{bottom:4px;right:4px;border-bottom-width:1px;border-right-width:1px;border-bottom-right-radius:5px}
#sheet-head,#sheet-foot{display:none}
.head{text-align:center;padding-top:0}
.mark{display:block;width:40px;height:40px;margin:0 auto 2px}
.brand{font-family:var(--script);color:var(--navy);font-size:46px;line-height:1.2}
.brand2{font-family:var(--sans);letter-spacing:.42em;font-size:10.5px;color:var(--goldd);margin-top:12px;padding-left:.42em}
.tag{font-size:12px;color:var(--soft);margin-top:6px;font-style:italic}
.orn{display:block;width:230px;height:auto;margin:8px auto 0}
.body{flex:1;padding-top:16px;overflow:hidden}
.foot{height:66px;padding-top:10px;text-align:center;font-family:var(--sans);font-size:10px;letter-spacing:.06em;color:var(--soft);border-top:1px solid var(--gold2);margin:0 4px 34px}
.foot .pg{margin-top:4px;letter-spacing:.2em;color:var(--goldd);font-size:9px}
.title{display:flex;justify-content:space-between;align-items:center;margin-bottom:18px}
.title h1{font-family:var(--script);font-weight:400;color:var(--navy);font-size:36px;line-height:1.5;padding-bottom:4px}
.meta{text-align:right;font-family:var(--sans);font-size:11px;color:var(--soft);letter-spacing:.04em}
.meta b{display:inline-block;font-size:13px;line-height:16px;color:var(--ink);letter-spacing:.08em;border:1px solid var(--gold2);background:rgba(255,253,250,.9);border-radius:99px;padding:2px 12px 7px;margin-bottom:4px}
.hero{border:1px solid var(--gold2);background:linear-gradient(180deg,rgba(255,253,250,.95),rgba(250,240,232,.9));border-radius:14px;padding:18px 22px 22px;text-align:center;margin-bottom:6px}
.hero .names{font-family:var(--script);color:var(--navy);font-size:40px;line-height:1.45}
.hero .names small{font-family:var(--serif);font-style:italic;font-size:16px;color:var(--goldd);margin:0 10px}
.hero .chips{margin-top:14px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap}
.chip{font-family:var(--sans);font-size:10.5px;line-height:14px;letter-spacing:.12em;text-transform:uppercase;border:1px solid var(--gold2);border-radius:99px;padding:3px 12px 8px;background:rgba(255,253,250,.9);color:var(--ink)}
.chip.paid{background:var(--navy);border-color:var(--gold);color:var(--goldl)}
section{padding-top:14px}
h2{display:flex;align-items:center;gap:10px;font-family:var(--sans);font-weight:500;font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--goldd);margin-bottom:6px}
h2 i{flex:1;height:1px;background:var(--gold2)} h2 i:first-child{flex:0 0 14px}
.row{display:flex;gap:14px;padding:5px 2px;border-bottom:1px dotted var(--gold2)}
.k{flex:0 0 31%;color:var(--soft);font-size:13px}.v{flex:1;font-size:14px;word-break:break-word}
.ev{display:flex;gap:12px;padding:8px 2px;border-bottom:1px dotted var(--gold2)}
.evn{flex:0 0 26px;height:26px;border-radius:50%;background:var(--navy);color:var(--goldl);font-family:var(--sans);font-size:12px;line-height:26px;text-align:center;margin-top:1px}
.evt{font-weight:600;color:var(--navy);font-size:15px}.ev p{font-size:13.5px}.lnk{color:var(--soft);font-size:11px!important;word-break:break-all}.note{font-style:italic;color:var(--soft)}
.pay{display:flex;gap:22px;align-items:flex-start}
.frame{border:1px solid var(--gold2);background:rgba(255,253,250,.95);border-radius:10px;padding:8px;box-shadow:0 2px 0 var(--gold2)}
.frame img{display:block;max-width:100%;max-height:400px;margin:0 auto;border-radius:4px}
.pay .frame{flex:0 0 230px}.pay .info{flex:1;padding-top:6px}
.big{font-family:var(--serif);font-size:30px;color:var(--ink)}
.grid{display:flex;flex-wrap:wrap;gap:16px;padding-top:4px}
figure.half{width:335px;padding-top:0}figure.half img{max-height:300px}
figcaption{font-family:var(--sans);font-size:10px;color:var(--soft);margin-top:5px;text-align:center;letter-spacing:.04em}
.steps p{display:flex;gap:10px;padding:4px 0;font-size:13.5px}.dot{flex:none;margin-top:1px}.steps b{flex:0 0 20px;height:20px;border-radius:50%;border:1px solid var(--navy);color:var(--navy);font-family:var(--sans);font-size:10px;line-height:18px;text-align:center;font-weight:500;margin-top:1px}
.thanks{text-align:center;font-family:var(--script);color:var(--navy);font-size:26px;padding-top:18px}
</style></head><body>
<div id="sheet-head"><div class="head"><img class="mark" src="/site/mark-gold.png" alt=""><div class="brand">Softmond</div><div class="brand2">WEDDINGS</div>
<div class="tag">Digital wedding invitations · wedding-invitation.softmond.com</div>
<img class="orn" src="/art/gold_ornamental_dividers.webp" alt=""></div></div>
<div id="sheet-foot"><div class="foot">${esc(BUSINESS.name)} · ${esc(BUSINESS.email)} · WhatsApp ${esc(BUSINESS.whatsappLabel)} · Instagram ${esc(BUSINESS.instagramHandle)}<br>Order ${esc(o.id)} · ${esc(when)}<div class="pg">PAGE {n} OF {t}</div></div></div>
<main id="flow">
<div class="blk"><div class="title"><h1>Order summary</h1><div class="meta"><b>${esc(o.id)}</b><br>${esc(when)}</div></div>
<div class="hero"><div class="names">${esc(couple[0] || "—")}<small>weds</small>${esc(couple[1] || "—")}</div>
<div class="chips"><span class="chip">${esc(theme?.name ?? o.theme)}${theme ? ` · ${esc(colorOf(theme, o.color).name)}` : ""}</span><span class="chip">${o.video ? "Website + video" : "Website"}</span><span class="chip paid">${esc(inr(amount(o)))}</span></div></div></div>
${section("Order", get("Order"))}
${section("Couple & families", get("Couple & families"))}
${events ? `<section class="blk"><h2><i></i>Events<i></i></h2>${events}</section>` : ""}
${section("Family & contacts", get("Family & contacts"))}
${section("Style", get("Style"))}
${section("Customer", ([["Name", o.customer.name], ["WhatsApp", o.customer.whatsapp], ["Email", o.customer.email]] as [string, string][]).filter(([, v]) => v))}
<section class="blk"><h2><i></i>Payment<i></i></h2><div class="pay">${screenshot ? `<div class="frame"><img src="${screenshot}"></div>` : ""}<div class="info">
${paidOnline(o) ? `<p class="k">Paid online</p><p class="big">${esc(inr(amount(o)))}</p><p>Razorpay · payment ID ${esc(o.payment.razorpay!.paymentId)}</p>` : `<p class="k">Paid by UPI to</p><p class="big">${esc(inr(amount(o)))}</p><p>${esc(BUSINESS.upi)} · ${esc(BUSINESS.upiName)}</p>`}
<div class="steps" style="margin-top:22px"><p class="k" style="margin-bottom:4px">What happens next</p>
<p>${dot(1)}${paidOnline(o) ? "Your payment is received — we confirm your order on WhatsApp within 24 hours." : "We verify your payment and confirm on WhatsApp within 24 hours."}</p>
${detailsPending(o) ? `<p>${dot(2)}Send us the parents' names, events, venues and photos, on the order page or on WhatsApp.</p>` : ""}
<p>${dot(detailsPending(o) ? 3 : 2)}We design your invitation and send a private preview.</p>
<p>${dot(detailsPending(o) ? 4 : 3)}Your final link${o.video ? " and video arrive" : " arrives"} within ${BUSINESS.deliveryDays} days.</p></div></div></div></section>
${pics ? `<section class="blk keep"><h2><i></i>Your attachments<i></i></h2></section><div class="grid">${pics}</div>` : ""}
<div class="blk thanks">Thank you for choosing Softmond</div>
</main></body></html>`;
}

/** the blessing and language a design is made for (Nikah → Bismillah, Christian → verse & English only, Punjabi → ਪੰਜਾਬੀ) */
export function faithDefaults(tags: string[]): Pick<Order, "invocation" | "language"> {
  if (tags.includes("Nikah")) return { invocation: "bismillah", language: "both" };
  if (tags.includes("Christian") && !tags.includes("Hindu")) return { invocation: "verse", language: "en" };
  if (tags.includes("Sikh")) return { invocation: "ikonkar", language: "pa" };
  if (tags.includes("Punjabi")) return { invocation: "ikonkar", language: "pa" };
  return { invocation: "ganesh", language: "both" };
}
