/**
 * The order email (server only — used by src/app/api/order/route.ts): sent to the customer with the order PDF,
 * payment screenshot and attachments, and blind-copied to Softmond.
 * Plain tables and inline styles, so they look right in Gmail, Outlook and phone mail apps.
 */
import { detailsAsk, detailsPending, paidOnline, slugFor, summary, type Order } from "./order";
import { BUSINESS, SITE_URL } from "./site";

/** the site's Midnight, Gold & Blush */
const C = { navy: "#212D4A", gold: "#BF9A5C", goldDeep: "#80602E", goldLight: "#ECDDBC", ink: "#1B2134", soft: "#5C6274", paper: "#FFFDFA", line: "#E6D6B4", page: "#F3ECE3", blush: "#FAF1EB" };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const br = (s: string) => esc(s).replace(/\n/g, "<br>");

export const coupleOf = (o: Order) => (o.first === "groom" ? `${o.groom.name} weds ${o.bride.name}` : `${o.bride.name} weds ${o.groom.name}`);

/** the letterhead around both emails */
function frame(inner: string, preheader: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:${C.page};">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page};padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:${C.paper};border:1px solid ${C.line};border-radius:18px;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:${C.ink};">
<tr><td style="padding:28px 28px 18px;text-align:center;background:${C.blush};border-bottom:1px solid ${C.line};">
  <img src="${SITE_URL}/site/mark-gold.png" width="54" height="54" alt="" style="display:block;margin:0 auto 10px;width:54px;height:54px;border:0;">
  <div style="font-family:'Brush Script MT','Segoe Script',Georgia,serif;font-style:italic;font-size:42px;line-height:1;color:${C.navy};">Softmond</div>
  <div style="margin-top:8px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:6px;color:${C.goldDeep};">WEDDINGS</div>
  <img src="${SITE_URL}/site/ornament.png" width="190" alt="" style="display:block;margin:14px auto 0;width:190px;max-width:70%;height:auto;border:0;">
</td></tr>
${inner}
<tr><td style="padding:22px 28px 26px;text-align:center;border-top:1px solid ${C.line};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:${C.soft};">
  ${esc(BUSINESS.name)} · <a href="mailto:${BUSINESS.email}" style="color:${C.navy};text-decoration:none;">${BUSINESS.email}</a> · WhatsApp <a href="https://wa.me/${BUSINESS.whatsapp}" style="color:${C.navy};text-decoration:none;">${esc(BUSINESS.whatsappLabel)}</a><br>
  Instagram <a href="${BUSINESS.instagram}" style="color:${C.navy};text-decoration:none;">${esc(BUSINESS.instagramHandle)}</a> · <a href="https://wedding-invitation.softmond.com" style="color:${C.soft};">wedding-invitation.softmond.com</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

/** every section of the order as a two-column table */
function details(o: Order, withCustomer: boolean) {
  return summary(o)
    .filter((s) => withCustomer || s.title !== "Customer & payment")
    .map(
      (s) => `<tr><td style="padding:18px 28px 0;">
  <div style="font-size:22px;font-style:italic;color:${C.navy};margin-bottom:6px;">${esc(s.title)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
  ${s.rows
    .map(
      ([k, v]) => `<tr>
    <td valign="top" style="width:38%;padding:7px 10px 7px 0;border-top:1px solid ${C.line};font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:${C.goldDeep};">${esc(k)}</td>
    <td valign="top" style="padding:7px 0;border-top:1px solid ${C.line};font-size:15px;line-height:1.5;color:${C.ink};">${br(v || "—")}</td>
  </tr>`,
    )
    .join("")}
  </table></td></tr>`,
    )
    .join("");
}

const button = (href: string, label: string, color = C.navy, text = C.goldLight) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:4px;padding:12px 20px;border-radius:999px;background:${color};color:${text};font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;">${esc(label)}</a>`;

/** to the customer — a warm thank-you with their order PDF */
export function customerMail(o: Order) {
  const subject = `Your Softmond Weddings order ${o.id} · ${coupleOf(o)}`;
  const steps = [
    paidOnline(o) ? "Your payment is received — we confirm your order on WhatsApp within 24 hours." : "We check your payment and confirm on WhatsApp within 24 hours.",
    ...(detailsPending(o) ? ["Send us the parents' names, events, venues, contact numbers and photos: on the order page, on WhatsApp, or by replying to this email."] : []),
    "We design your invitation and send you a private preview.",
    `Your final link${o.video ? " and video arrive" : " arrives"} within ${BUSINESS.deliveryDays} days. Small corrections are free.`,
  ];
  const inner = `<tr><td style="padding:22px 28px 0;text-align:center;">
  <div style="font-size:34px;font-style:italic;color:${C.navy};">Thank you!</div>
  <p style="margin:10px 0 0;font-size:17px;line-height:1.6;">Namaste ${esc(o.customer.name)},<br>we have received your order for <b>${esc(coupleOf(o))}</b>.</p>
  <div style="display:inline-block;margin-top:14px;padding:10px 18px;border:1px dashed ${C.gold};border-radius:12px;font-family:Arial,Helvetica,sans-serif;font-size:13px;letter-spacing:1px;">ORDER ID&nbsp; <b style="font-size:16px;color:${C.navy};">${esc(o.id)}</b></div>
  <p style="margin:12px 0 0;font-size:15px;color:${C.soft};">Your order summary (PDF) is attached${paidOnline(o) ? "" : ", with your payment screenshot"}.<br>Your invitation's link will be</p>
  <p style="margin:4px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;color:${C.ink};word-break:break-all;">wedding-invitation.softmond.com/${esc(slugFor(o))}</p>
</td></tr>
<tr><td style="padding:20px 28px 0;">
  <div style="font-size:22px;font-style:italic;color:${C.navy};margin-bottom:6px;">What happens next</div>
  ${steps.map((s, i) => `<div style="padding:8px 0;border-top:1px solid ${C.line};font-size:15px;line-height:1.5;"><b style="color:${C.goldDeep};">${i + 1}.</b> ${esc(s)}</div>`).join("")}
</td></tr>
${detailsPending(o) ? `<tr><td style="padding:16px 28px 0;text-align:center;">${button(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(detailsAsk(o))}`, "Send details on WhatsApp", "#1E9E55", "#fff")}</td></tr>` : ""}
${details(o, true)}
<tr><td style="padding:22px 28px 0;text-align:center;">
  <p style="margin:0 0 8px;font-size:15px;color:${C.soft};">Questions or a change? Just reply to this email, or</p>
  ${button(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(`Hi Softmond! About my order ${o.id}: `)}`, "Message us on WhatsApp", "#1E9E55", "#fff")}
</td></tr>`;
  const text = `Namaste ${o.customer.name},\n\nThank you! We have received your order ${o.id} for ${coupleOf(o)}. Your order summary (PDF) is attached.\n\nWhat happens next:\n${steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}\n\nQuestions? Reply to this email or WhatsApp ${BUSINESS.whatsappLabel}.\nFollow us on Instagram: ${BUSINESS.instagram}\n\nWith warm wishes,\n${BUSINESS.name}`;
  return { subject, html: frame(inner, `Order ${o.id} received — your order summary is attached`), text };
}

/** when the customer adds the details after paying: the whole order again, to the customer and Softmond */
export function detailsMail(o: Order) {
  const inner = `<tr><td style="padding:22px 28px 0;text-align:center;">
  <div style="font-size:34px;font-style:italic;color:${C.navy};">Details received</div>
  <p style="margin:10px 0 0;font-size:17px;line-height:1.6;">Namaste ${esc(o.customer.name)},<br>we have the details for your order <b>${esc(o.id)}</b>. We'll design your invitation and send you a private preview.</p>
  <p style="margin:12px 0 0;font-size:15px;color:${C.soft};">Please check them once. If anything is missing or wrong, just reply to this email or tell us on WhatsApp.</p>
</td></tr>
${details(o, true)}
<tr><td style="padding:22px 28px 0;text-align:center;">
  ${button(`https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(`Hi Softmond! About my order ${o.id}: `)}`, "Message us on WhatsApp", "#1E9E55", "#fff")}
</td></tr>`;
  const text = `Namaste ${o.customer.name},\n\nWe have the details for your order ${o.id} (${coupleOf(o)}). We'll design your invitation and send you a private preview.\n\nAnything missing or wrong? Reply to this email or WhatsApp ${BUSINESS.whatsappLabel}.\n\nWith warm wishes,\n${BUSINESS.name}`;
  return { subject: `Details for your order ${o.id} · ${coupleOf(o)}`, html: frame(inner, `Details for order ${o.id} received`), text };
}
