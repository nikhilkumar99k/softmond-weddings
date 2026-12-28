/**
 * One order as one spreadsheet row (server only). The Google Sheet script (apps-script/Sheet.gs)
 * matches values to columns by their header, so columns can be reordered — or new ones added here — at any time.
 */
import { amount, slugFor, type Order, type OrderPerson } from "./order";
import { themeById, colorOf } from "./themes";

const time12 = (t: string) => {
  if (!t) return "";
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};
const parents = (p: OrderPerson) => [p.mother, p.father].filter(Boolean).join(" & ");

export function orderRow(o: Order, extra: { emailed: boolean; files: string[]; paid?: "paid" | "unconfirmed" | null; details?: boolean }): Record<string, string | number> {
  const theme = themeById(o.theme);
  return {
    "Received at": new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
    "Order ID": o.id,
    // the details sent after payment are a second row with the same Order ID, and no amount, so totals still add up
    Status: extra.details ? "Details for this order" : extra.paid === "paid" ? "New — paid online" : extra.paid === "unconfirmed" ? "New — paid online, confirm in Razorpay" : "New — check payment",
    Payment: o.payment.razorpay ? `Razorpay ${o.payment.razorpay.paymentId} (${o.payment.razorpay.orderId})` : "UPI screenshot",
    Couple: o.first === "groom" ? `${o.groom.name} weds ${o.bride.name}` : `${o.bride.name} weds ${o.groom.name}`,
    Design: theme?.name ?? o.theme,
    Colour: theme ? colorOf(theme, o.color).name : o.color,
    Plan: o.video ? "Website + video" : "Website",
    "Amount (₹)": extra.details ? "" : amount(o),
    "Customer name": o.customer.name,
    WhatsApp: o.customer.whatsapp,
    Email: o.customer.email,
    "First event date": [...o.events].map((e) => e.date).filter(Boolean).sort()[0] ?? "",
    Events: o.events.map((e) => [e.name, `${e.date} ${time12(e.time)}`.trim(), `${[e.venue, e.venueAddress].filter(Boolean).join(", ")}${e.mapsLink ? ` (${e.mapsLink})` : ""}`.trim(), e.note].filter(Boolean).join(" — ")).join("\n"),
    Groom: o.groom.name,
    "Groom (2nd language)": o.groom.nameHi,
    "Groom's parents": parents(o.groom),
    "Groom's city": o.groom.city,
    "Groom's address": o.groom.address,
    Bride: o.bride.name,
    "Bride (2nd language)": o.bride.nameHi,
    "Bride's parents": parents(o.bride),
    "Bride's city": o.bride.city,
    "Bride's address": o.bride.address,
    "Name first": o.first,
    Grandparents: o.grandparents ? `${o.grandparents} (${o.grandparentsOf}${o.grandparentsLate ? ", late" : ""})` : "",
    "Invited by": o.hosts,
    "Phone numbers": o.contacts.filter((c) => c.name || c.phone).map((c) => `${c.name} ${c.phone}`.trim()).join("\n"),
    "Eager to welcome": o.welcome,
    "Awaiting presence": o.elders,
    "With affection": o.affection,
    Language: o.language,
    Blessing: o.invocation,
    Notes: o.notes,
    "Page address": `wedding-invitation.softmond.com/${slugFor(o)}`,
    "Email sent": extra.emailed ? "Yes" : "No",
    Files: extra.files.join(", "),
    "Came from": o.source ?? "",
    "Order JSON": JSON.stringify(o),
  };
}
