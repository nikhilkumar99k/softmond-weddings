/**
 * Softmond Weddings — order backend (free, runs in your Google account).
 *
 * The website's order form POSTs each order here. This script:
 *   1. saves the payment screenshot to Google Drive  → "Softmond Orders/<order id>/"
 *   2. adds a row to this Google Sheet               → status "Payment pending"
 *   3. emails the customer (copy of all details) and you (new-order alert)
 * and adds a "Softmond" menu to the sheet:
 *   • Confirm payment  → emails the customer that payment is verified (status "Paid")
 *   • Mark delivered   → asks for the invitation link and emails it (status "Delivered")
 *
 * Setup: see apps-script/README.md. No passwords are stored anywhere — emails are sent by
 * your own Google account through MailApp (free quota: about 100 emails a day).
 */

const CONFIG = {
  BUSINESS: "Softmond Weddings",
  OWNER_EMAIL: "we.softmond@gmail.com",
  WHATSAPP: "+91 80761 59594",
  UPI: "softmond@upi",
  DELIVERY_DAYS: 7,
  PRICE_SITE: 999,
  PRICE_VIDEO: 500,
  SITE: "wedding-invitation.softmond.com",
  FOLDER: "Softmond Orders",
  SHEET: "Orders",
};

const THEMES = {
  "royal-palace": "Royal Palace",
  "varmala": "Varmala",
  "kaleera": "Kaleera",
  "shab-e-noor": "Shab-e-Noor",
  "heirloom": "Heirloom",
  "south-temple": "Kalyanam",
  "kerala": "Kasavu",
  "midnight-soiree": "Midnight Soirée",
  "phulkari": "Phulkari",
  "cathedral": "Cathedral",
  "mehfil": "Mehfil",
  "chapel": "Chapel",
  "qubool-hai": "Qubool Hai",
  "nikah": "Noor — Nikah",
  "ever-after": "Ever After",
  "royal-peacock": "Royal Peacock",
  "haldi-marigold": "Haldi Marigold",
  "garden-pastel": "Garden Reception",
  "destination": "Destination",
  "minimal-ivory": "Minimal Ivory",
  "first-dance": "First Dance",
  "radha-krishna": "Radha–Krishna",
  "ram-sita": "Ram–Sita",
  "shiv-parvati": "Shiv–Parvati",
  "mandir": "Mandir",
  "royal-rajasthan": "Royal Rajasthan",
  "ruby-hour": "The Ruby Hour",
  "sacred-mandir": "Sacred Mandir",
  "enchanted-forest": "Enchanted Forest",
  "ivory-palace": "Ivory Palace",
  "midnight-royal": "Midnight Royal",
  "cherry-blossom": "Cherry Blossom",
  "road-to-forever": "Road to Forever",
  "crimson-stage": "Crimson Stage",
  "rose-velvet": "Rose Velvet",
};

const HEADERS = ["Created", "Order ID", "Status", "Theme", "Plan", "Amount", "Customer", "Email", "WhatsApp", "UTR", "Screenshot", "Couple", "Page", "Events", "Details", "JSON", "Screenshot fingerprint"];

/* ---------------- receiving an order ---------------- */

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.website) return json({ ok: true }); // hidden trap field: bots fill it, people never see it
    const o = clean(body.order);
    if (!o.id || !o.customer.whatsapp || !o.groom.name || !o.bride.name) throw new Error("Missing details");

    // one order per phone number every 2 minutes (stops accidental double-taps and simple spam)
    const cache = CacheService.getScriptCache();
    const key = "o:" + o.customer.whatsapp.replace(/\D/g, "");
    if (cache.get(key)) throw new Error("An order was just received from this number — please wait 2 minutes");
    cache.put(key, "1", 120);

    const amount = CONFIG.PRICE_SITE + (o.video ? CONFIG.PRICE_VIDEO : 0);
    // files: payment screenshot + up to 5 attachments → Drive, and as blobs for the email and the PDF
    const shot = toBlob(body.screenshot, o.id + "-payment");
    const extras = (body.attachments || []).slice(0, 5).map((x, i) => toBlob(x && x.data, o.id + "-attachment-" + (i + 1), x && x.name)).filter(Boolean);
    const dir = folder_(folder_(DriveApp.getRootFolder(), CONFIG.FOLDER), o.id);
    const shotUrl = shot ? dir.createFile(shot).getUrl() : "";
    extras.forEach((b) => dir.createFile(b));
    const pdf = orderPdf(o, amount, body.screenshot, body.attachments || []);
    dir.createFile(pdf);

    // a payment screenshot counts for the first order only — a repeat is marked as a duplicate
    const dupOf = duplicateOf_(o.payment.shotHash, o.payment.utr);
    sheet().appendRow([
      new Date(), o.id, dupOf ? "DUPLICATE payment (first used by " + dupOf + ")" : "Payment pending", (THEMES[o.theme] || o.theme) + (o.color ? " · " + o.color : ""), o.video ? "Website + video" : "Website", amount,
      o.customer.name, o.customer.email, o.customer.whatsapp, o.payment.utr, shotUrl,
      couple(o), CONFIG.SITE + "/" + slug(o), o.events.map(eventLine).join("\n"), summaryText(o, amount), JSON.stringify(o), o.payment.shotHash,
    ]);

    // From Softmond Weddings → the customer (if they gave an email), with a blind copy to Softmond.
    // No customer email → the same email (and PDF) goes to Softmond only.
    const files = [pdf].concat(shot ? [shot] : []).concat(extras);
    const text =
      "Namaste " + o.customer.name + ",\n\nThank you for choosing " + CONFIG.BUSINESS + "! We have received your order " + o.id + " and your payment screenshot. Your complete order is attached as a PDF.\n\n" +
      (dupOf ? "PLEASE NOTE: this payment screenshot was already used for order " + dupOf + ". One payment counts for one order, so this order will be confirmed after a new payment of ₹" + amount + ". Reply here or WhatsApp us if this is a mistake.\n\n" : "") +
      "What happens next\n  1. We check your payment (₹" + amount + " to " + CONFIG.UPI + ") and confirm on WhatsApp within 24 hours.\n" +
      "  2. We design your invitation and send you a private preview.\n" +
      "  3. Your final link" + (o.video ? " and video arrive" : " arrives") + " within " + CONFIG.DELIVERY_DAYS + " days.\n\n" +
      "Your details (reply to this email or WhatsApp us at " + CONFIG.WHATSAPP + " for any correction):\n\n" + summaryText(o, amount) +
      "\n\nWith warm wishes,\n" + CONFIG.BUSINESS + "\n" + CONFIG.OWNER_EMAIL + " · WhatsApp " + CONFIG.WHATSAPP;
    const mail = {
      replyTo: CONFIG.OWNER_EMAIL,
      name: CONFIG.BUSINESS,
      subject: (dupOf ? "[Payment already used] " : "") + CONFIG.BUSINESS + " · order " + o.id + " · " + couple(o) + " 💐",
      body: text,
      attachments: files,
    };
    if (o.customer.email) MailApp.sendEmail(Object.assign({ to: o.customer.email, bcc: CONFIG.OWNER_EMAIL }, mail));
    else MailApp.sendEmail(Object.assign({}, mail, { to: CONFIG.OWNER_EMAIL, replyTo: CONFIG.OWNER_EMAIL, subject: "[No customer email] " + mail.subject, body: "The customer gave no email — WhatsApp " + o.customer.whatsapp + ".\nSheet: " + SpreadsheetApp.getActive().getUrl() + "\n\n" + text }));
    return json({ ok: true, id: o.id });
  } catch (err) {
    return json({ ok: false, error: String(err.message || err) });
  }
}

/** the order that first used this screenshot fingerprint or UTR, if any */
function duplicateOf_(hash, utr) {
  if (!hash && !utr) return "";
  const sh = sheet();
  const n = sh.getLastRow() - 1;
  if (n < 1) return "";
  const rows = sh.getRange(2, 1, n, HEADERS.length).getValues();
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if ((hash && r[16] === hash) || (utr && String(r[9]) === String(utr))) return r[1];
  }
  return "";
}

/** "data:image/jpeg;base64,…" → a file blob (null if it isn't an image) */
function toBlob(dataUrl, base, original) {
  if (!dataUrl || String(dataUrl).indexOf("data:image/") !== 0) return null;
  const parts = String(dataUrl).split(",");
  const mime = parts[0].slice(5).split(";")[0];
  const bytes = Utilities.base64Decode(parts[1]);
  if (bytes.length > 6 * 1024 * 1024) throw new Error("A picture is too large");
  const ext = (original && original.indexOf(".") > 0 ? original.split(".").pop() : mime.split("/")[1] || "jpg").replace(/[^a-z0-9]/gi, "");
  return Utilities.newBlob(bytes, mime, base + "." + ext);
}

/** The order as a PDF: every detail, the payment screenshot and the attachments */
function orderPdf(o, amount, screenshot, attachments) {
  const e = (t) => String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const sections = summaryText(o, amount).split("\n\n").map((block) => {
    const lines = block.split("\n");
    return "<h2>" + e(lines[0]) + "</h2><table>" + lines.slice(1).map((l) => {
      const i = l.indexOf(": ");
      return i > 0 ? "<tr><th>" + e(l.slice(0, i).trim()) + "</th><td>" + e(l.slice(i + 2)) + "</td></tr>" : "<tr><td colspan='2'>" + e(l.trim()) + "</td></tr>";
    }).join("") + "</table>";
  }).join("");
  const img = (src, cap) => (src && String(src).indexOf("data:image/") === 0 ? "<figure><img src='" + src + "'><figcaption>" + e(cap) + "</figcaption></figure>" : "");
  const imgs = img(screenshot, "Payment screenshot") + attachments.slice(0, 5).map((x) => img(x && x.data, x && x.name)).join("");
  const html = "<html><head><meta charset='utf-8'><style>" +
    "body{font-family:Georgia,serif;color:#3a1f14;margin:28px}h1{font-size:24px;color:#9e1b24;margin:0}.top{border-bottom:2px solid #c99a3a;padding-bottom:10px;margin-bottom:6px}" +
    "h2{font-size:13px;text-transform:uppercase;letter-spacing:.12em;color:#9a7020;margin:18px 0 4px;border-bottom:1px solid #eadbb0}" +
    "table{width:100%;border-collapse:collapse;font-size:12px}th{text-align:left;width:34%;color:#6e4e3a;font-weight:normal;padding:3px 6px 3px 0;vertical-align:top}td{padding:3px 0;vertical-align:top}" +
    "figure{display:inline-block;width:220px;margin:8px 10px 0 0;vertical-align:top}figure img{width:100%;border:1px solid #eadbb0}figcaption{font-size:10px;color:#6e4e3a}" +
    "</style></head><body><div class='top'><h1>" + e(CONFIG.BUSINESS) + "</h1><div>Wedding invitation order <b>" + e(o.id) + "</b> · " + e(new Date().toLocaleString("en-IN")) + "</div></div>" +
    sections + "<h2>Payment screenshot &amp; attachments</h2>" + (imgs || "<p>—</p>") +
    "<p style='margin-top:24px;font-size:10px;color:#6e4e3a'>" + e(CONFIG.BUSINESS) + " · " + e(CONFIG.OWNER_EMAIL) + " · WhatsApp " + e(CONFIG.WHATSAPP) + "</p></body></html>";
  return Utilities.newBlob(html, "text/html", o.id + ".html").getAs("application/pdf").setName(CONFIG.BUSINESS.replace(/\s+/g, "-") + "-" + o.id + ".pdf");
}

function doGet() {
  return json({ ok: true, service: CONFIG.BUSINESS + " orders" });
}

/* ---------------- sheet menu ---------------- */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("Softmond")
    .addItem("Confirm payment (selected row)", "confirmPayment")
    .addItem("Mark delivered + send link (selected row)", "markDelivered")
    .addToUi();
}

function selectedOrder_() {
  const sh = sheet();
  const row = sh.getActiveRange().getRow();
  if (row < 2) throw new Error("Select an order row first");
  const v = sh.getRange(row, 1, 1, HEADERS.length).getValues()[0];
  return { sh: sh, row: row, id: v[1], name: v[6], email: v[7], couple: v[11], page: v[12], plan: v[4] };
}

function confirmPayment() {
  const o = selectedOrder_();
  MailApp.sendEmail({
    to: o.email,
    replyTo: CONFIG.OWNER_EMAIL,
    name: CONFIG.BUSINESS,
    subject: "Payment confirmed · order " + o.id + " ✅",
    body:
      "Namaste " + o.name + ",\n\nYour payment for order " + o.id + " is confirmed — thank you!\n\n" +
      "We have started designing the invitation for " + o.couple + ". You will receive a private preview on WhatsApp, and the final link within " + CONFIG.DELIVERY_DAYS + " days.\n\n" +
      "With warm wishes,\n" + CONFIG.BUSINESS + "\nWhatsApp " + CONFIG.WHATSAPP,
  });
  o.sh.getRange(o.row, 3).setValue("Paid");
  SpreadsheetApp.getUi().alert("Payment confirmation sent to " + o.email);
}

function markDelivered() {
  const o = selectedOrder_();
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt("Invitation link for " + o.couple, "https://" + o.page, ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const link = r.getResponseText() || "https://" + o.page;
  MailApp.sendEmail({
    to: o.email,
    replyTo: CONFIG.OWNER_EMAIL,
    name: CONFIG.BUSINESS,
    subject: "Your wedding invitation is ready 💐 " + o.couple,
    body:
      "Namaste " + o.name + ",\n\nYour invitation is ready:\n\n" + link + "\n\n" +
      "Share it with your guests on WhatsApp — it opens with a beautiful preview card." +
      (String(o.plan).indexOf("video") >= 0 ? "\nYour video is on its way on WhatsApp." : "") +
      "\n\nNeed a correction? Just reply or WhatsApp " + CONFIG.WHATSAPP + " — small changes are free until the wedding day.\n\nWishing you a lifetime of happiness,\n" + CONFIG.BUSINESS,
  });
  o.sh.getRange(o.row, 3).setValue("Delivered");
  ui.alert("Link sent to " + o.email);
}

/* ---------------- helpers ---------------- */

function sheet() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(CONFIG.SHEET);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SHEET);
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold");
  }
  return sh;
}

function saveScreenshot(id, dataUrl) {
  if (!dataUrl || String(dataUrl).indexOf("data:image/") !== 0) return "";
  const parts = String(dataUrl).split(",");
  const mime = parts[0].slice(5).split(";")[0];
  const bytes = Utilities.base64Decode(parts[1]);
  if (bytes.length > 6 * 1024 * 1024) throw new Error("Screenshot too large");
  const root = folder_(DriveApp.getRootFolder(), CONFIG.FOLDER);
  const dir = folder_(root, id);
  const file = dir.createFile(Utilities.newBlob(bytes, mime, id + "-payment." + (mime.split("/")[1] || "jpg")));
  return file.getUrl();
}

function folder_(parent, name) {
  const it = parent.getFoldersByName(name);
  return it.hasNext() ? it.next() : parent.createFolder(name);
}

/** keep only expected fields and short strings */
function clean(o) {
  const s = (v, n) => String(v == null ? "" : v).slice(0, n || 300);
  const p = (x) => ({ name: s(x && x.name, 80), nameHi: s(x && x.nameHi, 80), mother: s(x && x.mother, 120), father: s(x && x.father, 120), address: s(x && x.address, 200), city: s(x && x.city, 60) });
  return {
    id: s(o.id, 20), theme: s(o.theme, 30), color: s(o.color, 30), video: !!o.video, first: o.first === "bride" ? "bride" : "groom",
    groom: p(o.groom), bride: p(o.bride),
    grandparents: s(o.grandparents, 200), grandparentsOf: o.grandparentsOf === "bride" ? "bride" : "groom", grandparentsLate: !!o.grandparentsLate,
    events: (o.events || []).slice(0, 8).map((e) => ({ name: s(e.name, 60), date: s(e.date, 10), time: s(e.time, 5), venue: s(e.venue, 120), venueAddress: s(e.venueAddress, 200), mapsLink: s(e.mapsLink, 300), note: s(e.note, 200) })),
    hosts: s(o.hosts, 200), contacts: (o.contacts || []).slice(0, 4).map((c) => ({ name: s(c.name, 80), phone: s(c.phone, 20) })),
    welcome: s(o.welcome, 300), elders: s(o.elders, 600), affection: s(o.affection, 300),
    language: s(o.language, 4), invocation: s(o.invocation, 10), photosLink: s(o.photosLink, 300), notes: s(o.notes, 1000),
    customer: { name: s(o.customer && o.customer.name, 80), email: s(o.customer && o.customer.email, 120), whatsapp: s(o.customer && o.customer.whatsapp, 20) },
    payment: { utr: s(o.payment && o.payment.utr, 20), screenshotName: s(o.payment && o.payment.screenshotName, 120), shotHash: s(o.payment && o.payment.shotHash, 64), attachments: ((o.payment && o.payment.attachments) || []).slice(0, 5).map((n) => s(n, 120)) },
  };
}

function couple(o) {
  return o.first === "groom" ? o.groom.name + " weds " + o.bride.name : o.bride.name + " weds " + o.groom.name;
}
function slug(o) {
  const w = (x) => String(x).trim().split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, "");
  return o.first === "groom" ? w(o.groom.name) + "-weds-" + w(o.bride.name) : w(o.bride.name) + "-weds-" + w(o.groom.name);
}
function eventLine(e, i) {
  return (i + 1) + ". " + (e.name || "Event") + " — " + (e.date || "?") + " " + (e.time || "") + " · " + (e.venue || "?") + (e.venueAddress ? ", " + e.venueAddress : "") + (e.mapsLink ? " · " + e.mapsLink : "") + (e.note ? " · " + e.note : "");
}
function summaryText(o, amount) {
  const pp = (label, p) => "  " + label + ": " + p.name + (p.nameHi ? " (" + p.nameHi + ")" : "") + "\n  " + label + "'s parents: " + [p.mother, p.father].filter(String).join(" & ") + "\n  " + label + "'s city: " + [p.address, p.city].filter(String).join(", ");
  return [
    "ORDER\n  Order ID: " + o.id + "\n  Theme: " + (THEMES[o.theme] || o.theme) + " · colour: " + (o.color || "default") + "\n  Plan: " + (o.video ? "Website + video" : "Website") + " — ₹" + amount + "\n  Page: " + CONFIG.SITE + "/" + slug(o),
    "COUPLE & FAMILIES\n  Names shown as: " + couple(o) + "\n" + pp("Groom", o.groom) + "\n" + pp("Bride", o.bride) + (o.grandparents ? "\n  Blessings of: " + o.grandparents : ""),
    "EVENTS\n" + o.events.map((e, i) => "  " + eventLine(e, i)).join("\n"),
    "FAMILY & CONTACTS\n  Lovingly invited by: " + (o.hosts || "—") + "\n  Contacts: " + o.contacts.map((c) => c.name + " " + c.phone).join(", ") + "\n  Eager to welcome you: " + (o.welcome || "—") + "\n  Awaiting your presence: " + (o.elders || "—") + "\n  With affection: " + (o.affection || "—"),
    "STYLE\n  Language: " + o.language + " · Blessing: " + o.invocation + "\n  Notes: " + (o.notes || "—"),
    "PAYMENT\n  Paid to: " + CONFIG.UPI + " · ₹" + amount + "\n  Attachments: " + ((o.payment.attachments || []).join(", ") || "—") + "\n  Customer: " + o.customer.name + " · " + o.customer.email + " · " + o.customer.whatsapp,
  ].join("\n\n");
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
