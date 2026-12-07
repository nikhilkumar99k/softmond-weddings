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
  payment: { utr: string; screenshotName: string; shotHash?: string; attachments?: string[] };
};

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
    events: [emptyEvent("Haldi · Mehendi"), emptyEvent("Sangeet"), emptyEvent("Wedding")],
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
 *  fixed    → am=1500            (amount locked)
 *  editable → am=1500 & mam=1    (₹1,500 filled in, customer can change it)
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

/** The order as labelled sections — used on the review step, in the emails and in the WhatsApp message. */
export function summary(o: Order): { title: string; rows: [string, string][] }[] {
  const theme = themeById(o.theme);
  return [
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
        `${fmtDate(e.date)} · ${fmtTime(e.time)} onwards · ${e.venue || "—"}${e.venueAddress ? `, ${e.venueAddress}` : ""}${e.mapsLink ? ` · ${e.mapsLink}` : ""}${e.note ? ` · ${e.note}` : ""}`,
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
        ["Paid to", `${BUSINESS.upi} · ${inr(amount(o))}`],
        ["Screenshot", o.payment.screenshotName || "—"],
        ["Other attachments", o.payment.attachments?.length ? o.payment.attachments.join(", ") : "—"],
      ],
    },
  ];
}

export const summaryText = (o: Order) => summary(o).map((s) => `*${s.title}*\n${s.rows.map(([k, v]) => `${k}: ${v}`).join("\n")}`).join("\n\n");

/** The message a customer can send instead of (or after) the form */
export const WHATSAPP_TEMPLATE = (themeName = "") =>
  `Hi Softmond! I'd like a wedding invitation website${themeName ? ` (${themeName} theme)` : ""}.

Groom's name:
Bride's name:
Groom's parents:
Bride's parents:
Events (name, date, time, venue):
Contact numbers to show:

I'll pay ₹${BUSINESS.priceSite} to ${BUSINESS.upi} and share the screenshot here.`;

/** The WhatsApp message that opens after ordering */
export const orderWhatsapp = (o: Order) =>
  `Hi ${BUSINESS.name}!\nMy order ID is *${o.id}*.\nName: ${o.customer.name}\nDesign: ${themeById(o.theme)?.name ?? o.theme}${o.video ? " + video" : ""} · ${inr(amount(o))}\nCouple: ${o.first === "groom" ? `${o.groom.name} weds ${o.bride.name}` : `${o.bride.name} weds ${o.groom.name}`}\nI'm sending my order PDF and payment screenshot here.`;

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Printable order (the same layout as the PDF the Apps Script attaches to the email). */
export function orderPdfHtml(o: Order, screenshot: string, extras: { name: string; data: string }[]) {
  const sections = summary(o)
    .map((s) => `<h2>${esc(s.title)}</h2><table>${s.rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v).replace(/\n/g, "<br>")}</td></tr>`).join("")}</table>`)
    .join("");
  const imgs = [
    screenshot ? `<figure><img src="${screenshot}"><figcaption>Payment screenshot</figcaption></figure>` : "",
    ...extras.map((x) => `<figure><img src="${x.data}"><figcaption>${esc(x.name)}</figcaption></figure>`),
  ].join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(o.id)} · ${esc(BUSINESS.name)}</title><style>
body{font-family:Georgia,serif;color:#3a1f14;margin:32px;}
header{border-bottom:2px solid #c99a3a;padding-bottom:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:flex-end}
header h1{font-size:26px;margin:0;color:#9e1b24} header p{margin:2px 0;font-size:13px;color:#6e4e3a}
h2{font-size:15px;text-transform:uppercase;letter-spacing:.12em;color:#9a7020;margin:22px 0 6px;border-bottom:1px solid #eadbb0;padding-bottom:4px}
table{width:100%;border-collapse:collapse;font-size:13px} th{text-align:left;width:34%;color:#6e4e3a;font-weight:normal;padding:4px 8px 4px 0;vertical-align:top} td{padding:4px 0;vertical-align:top}
.imgs{display:flex;flex-wrap:wrap;gap:14px;margin-top:8px} figure{margin:0;width:230px;page-break-inside:avoid} figure img{width:100%;border:1px solid #eadbb0;border-radius:6px} figcaption{font-size:11px;color:#6e4e3a;margin-top:4px}
footer{margin-top:28px;font-size:11px;color:#6e4e3a;border-top:1px solid #eadbb0;padding-top:8px}
</style></head><body><header><div><h1>${esc(BUSINESS.name)}</h1><p>Wedding invitation order</p></div><div style="text-align:right"><p><b>${esc(o.id)}</b></p><p>${esc(new Date(o.createdAt || Date.now()).toLocaleString("en-IN"))}</p></div></header>
${sections}<h2>Payment screenshot &amp; attachments</h2><div class="imgs">${imgs || "<p>—</p>"}</div>
<footer>${esc(BUSINESS.name)} · ${esc(BUSINESS.email)} · WhatsApp ${esc(BUSINESS.whatsappLabel)}</footer></body></html>`;
}

/** the blessing and language a design is made for (Nikah → Bismillah, Christian → verse & English only, Punjabi → ਪੰਜਾਬੀ) */
export function faithDefaults(tags: string[]): Pick<Order, "invocation" | "language"> {
  if (tags.includes("Nikah")) return { invocation: "bismillah", language: "both" };
  if (tags.includes("Christian")) return { invocation: "verse", language: "en" };
  if (tags.includes("Sikh")) return { invocation: "ikonkar", language: "pa" };
  if (tags.includes("Punjabi")) return { invocation: "ikonkar", language: "pa" };
  return { invocation: "ganesh", language: "both" };
}
