/**
 * The two emails sent for every order (server only — used by src/app/api/order/route.ts):
 *  - to Softmond: the full order, the customer's contacts, the order PDF, payment screenshot and attachments
 *  - to the customer (when they gave an email): a thank-you, what happens next, and their order PDF
 * Plain tables and inline styles, so they look right in Gmail, Outlook and phone mail apps.
 */
import { amount, slugFor, summary, type Order } from "./order";
import { BUSINESS, inr } from "./site";
import { themeById } from "./themes";

const C = { maroon: "#7A1F2B", gold: "#B8925A", ink: "#3B2A20", soft: "#6E5646", paper: "#FFFBF3", line: "#E8D9BF" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const br = (s: string) => esc(s).replace(/\n/g, "<br>");

export const coupleOf = (o: Order) => (o.first === "groom" ? `${o.groom.name} weds ${o.bride.name}` : `${o.bride.name} weds ${o.groom.name}`);

/** the letterhead around both emails */
function frame(inner: string, preheader: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F3EADB;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3EADB;padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:${C.paper};border:1px solid ${C.line};border-radius:18px;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:${C.ink};">
<tr><td style="padding:28px 28px 8px;text-align:center;">
  <div style="font-family:'Brush Script MT','Segoe Script',Georgia,serif;font-style:italic;font-size:40px;line-height:1;color:${C.maroon};">Softmond</div>
  <div style="margin-top:6px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:6px;color:${C.gold};">WEDDINGS</div>
  <div style="margin:14px auto 0;width:120px;border-top:1px solid ${C.gold};"></div>
</td></tr>
${inner}
<tr><td style="padding:22px 28px 26px;text-align:center;border-top:1px solid ${C.line};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:${C.soft};">
  ${esc(BUSINESS.name)} · <a href="mailto:${BUSINESS.email}" style="color:${C.maroon};text-decoration:none;">${BUSINESS.email}</a> · WhatsApp <a href="https://wa.me/${BUSINESS.whatsapp}" style="color:${C.maroon};text-decoration:none;">${esc(BUSINESS.whatsappLabel)}</a><br>
  <a href="https://wedding-invitation.softmond.com" style="color:${C.soft};">wedding-invitation.softmond.com</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

/** every section of the order as a two-column table */
function details(o: Order, withCustomer: boolean) {
  return summary(o)
    .filter((s) => withCustomer || s.title !== "Customer & payment")
    .map(
      (s) => `<tr><td style="padding:18px 28px 0;">
  <div style="font-size:22px;font-style:italic;color:${C.maroon};margin-bottom:6px;">${esc(s.title)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
  ${s.rows
    .map(
      ([k, v]) => `<tr>
    <td valign="top" style="width:38%;padding:7px 10px 7px 0;border-top:1px solid ${C.line};font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${C.gold};">${esc(k)}</td>
    <td valign="top" style="padding:7px 0;border-top:1px solid ${C.line};font-size:15px;line-height:1.5;color:${C.ink};">${br(v || "—")}</td>
  </tr>`,
    )
    .join("")}
  </table></td></tr>`,
    )
    .join("");
}

const button = (href: string, label: string, color = C.maroon) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:4px;padding:12px 20px;border-radius:999px;background:${color};color:#fff;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;">${esc(label)}</a>`;

/** to Softmond — everything needed to check the payment and start the design */
export function ownerMail(o: Order, files: string[]) {
  const theme = themeById(o.theme)?.name ?? o.theme;
  const wa = o.customer.whatsapp.replace(/\D/g, "");
  const waIntl = wa.length === 10 ? `91${wa}` : wa;
  const subject = `New order ${o.id} · ${coupleOf(o)} · ${inr(amount(o))}`;
  const inner = `<tr><td style="padding:20px 28px 0;text-align:center;">
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;color:${C.gold};">NEW ORDER · ${esc(o.id)}</div>
  <div style="margin-top:8px;font-size:30px;font-style:italic;color:${C.maroon};">${esc(coupleOf(o))}</div>
  <div style="margin-top:6px;font-size:16px;color:${C.soft};">${esc(theme)} · ${o.video ? "Website + video" : "Website"} · <b style="color:${C.ink};">${inr(amount(o))}</b></div>
  <div style="margin:16px 0 4px;padding:12px 14px;border-radius:12px;background:#FBF1DE;font-size:15px;line-height:1.6;text-align:left;">
    <b>Customer:</b> ${esc(o.customer.name)}<br>
    <b>WhatsApp:</b> ${esc(o.customer.whatsapp)}${o.customer.email ? `<br><b>Email:</b> ${esc(o.customer.email)}` : ""}<br>
    <b>Payment:</b> check the attached screenshot against your UPI app before confirming.
  </div>
  <div style="margin-top:10px;">${wa.length >= 10 ? button(`https://wa.me/${waIntl}?text=${encodeURIComponent(`Namaste ${o.customer.name}! This is Softmond Weddings — we've received your order ${o.id}.`)}`, "WhatsApp the customer", "#1E9E55") : ""}</div>
</td></tr>
${details(o, true)}
<tr><td style="padding:18px 28px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;color:${C.soft};">Attached: ${esc(files.join(", ") || "nothing")}</td></tr>`;
  const text = `New order ${o.id}\n${coupleOf(o)} · ${theme} · ${inr(amount(o))}\nCustomer: ${o.customer.name} · WhatsApp ${o.customer.whatsapp}${o.customer.email ? ` · ${o.customer.email}` : ""}\n\n${summary(o)
    .map((s) => `${s.title.toUpperCase()}\n${s.rows.map(([k, v]) => `${k}: ${v}`).join("\n")}`)
    .join("\n\n")}`;
  return { subject, html: frame(inner, `${coupleOf(o)} · ${inr(amount(o))} · ${o.customer.name}`), text };
}

/** to the customer — a warm thank-you with their order PDF */
export function customerMail(o: Order) {
  const subject = `Your Softmond Weddings order ${o.id} · ${coupleOf(o)}`;
  const steps = [
    "We check your payment and confirm on WhatsApp within 24 hours.",
    "We design your invitation and send you a private preview.",
    `Your final link${o.video ? " and video arrive" : " arrives"} within ${BUSINESS.deliveryDays} days. Small corrections are free.`,
  ];
  const inner = `<tr><td style="padding:22px 28px 0;text-align:center;">
  <div style="font-size:34px;font-style:italic;color:${C.maroon};">Thank you!</div>
  <p style="margin:10px 0 0;font-size:17px;line-height:1.6;">Namaste ${esc(o.customer.name)},<br>we have received your order for <b>${esc(coupleOf(o))}</b>.</p>
  <div style="display:inline-block;margin-top:14px;padding:10px 18px;border:1px dashed ${C.gold};border-radius:12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:1px;">ORDER ID&nbsp; <b style="font-size:16px;color:${C.maroon};">${esc(o.id)}</b></div>
  <p style="margin:12px 0 0;font-size:15px;color:${C.soft};">Your complete order is attached as a PDF.<br>Your invitation's link will be</p>
  <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;color:${C.ink};word-break:break-all;">wedding-invitation.softmond.com/${esc(slugFor(o))}</p>
</td></tr>
<tr><td style="padding:20px 28px 0;">
  <div style="font-size:22px;font-style:italic;color:${C.maroon};margin-bottom:6px;">What happens next</div>
  ${steps.map((s, i) => `<div style="padding:8px 0;border-top:1px solid ${C.line};font-size:15px;line-height:1.5;"><b style="color:${C.maroon};">${i + 1}.</b> ${esc(s)}</div>`).join("")}
</td></tr>
${details(o, false)}
<tr><td style="padding:22px 28px 0;text-align:center;">
  <p style="margin:0 0 8px;font-size:15px;color:${C.soft};">Questions or a change? Just reply to this email, or</p>
  ${button(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(`Hi Softmond! About my order ${o.id}: `)}`, "Message us on WhatsApp", "#1E9E55")}
</td></tr>`;
  const text = `Namaste ${o.customer.name},\n\nThank you! We have received your order ${o.id} for ${coupleOf(o)}. Your complete order is attached as a PDF.\n\nWhat happens next:\n${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nQuestions? Reply to this email or WhatsApp ${BUSINESS.whatsappLabel}.\n\nWith warm wishes,\n${BUSINESS.name}`;
  return { subject, html: frame(inner, `Order ${o.id} received — your order PDF is attached`), text };
}
