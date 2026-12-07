/**
 * Softmond Weddings — order sheet.
 * Paste this into the Google Sheet's Extensions → Apps Script, then Deploy → New deployment → Web app
 * (Execute as: Me · Who has access: Anyone). Put the /exec URL in Vercel as SHEET_WEBHOOK_URL.
 *
 * Each order from the website becomes one new row. The first row holds the column names;
 * values are matched to columns by name, and any new column is added at the end automatically.
 * You can add your own columns (e.g. "Delivered link") — the script never touches them.
 */
const TAB = "Orders";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = JSON.parse(e.postData.contents);
    if (!row || !row["Order ID"]) return out({ ok: false, error: "no order" });
    const ss = SpreadsheetApp.getActive();
    const sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB);
    let head = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String) : [];
    const missing = Object.keys(row).filter((k) => head.indexOf(k) === -1);
    if (missing.length) {
      sh.getRange(1, head.length + 1, 1, missing.length).setValues([missing]).setFontWeight("bold").setBackground("#F3E6CC");
      head = head.concat(missing);
      sh.setFrozenRows(1);
    }
    // text cells stay text (phone numbers, IDs), numbers stay numbers
    const values = head.map((k) => (k in row ? (typeof row[k] === "number" ? row[k] : "'" + String(row[k])) : ""));
    sh.appendRow(values);
    return out({ ok: true, row: sh.getLastRow() });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return out({ ok: true, service: "Softmond order sheet" });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
