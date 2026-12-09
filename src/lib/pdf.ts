/**
 * Turns the order's letterhead HTML (see `orderPdfHtml`) into a real A4 PDF and downloads it on this device.
 * - The browser draws the pages itself, so हिंदी / ਪੰਜਾਬੀ names come out right, in the site's own fonts.
 * - `.blk` blocks are laid out sheet by sheet and never cut in half; every sheet gets the letterhead and footer.
 * - The two PDF libraries load only when a PDF is made, so they never slow the site down.
 */
const PAGE_W = 794; // A4 at 96 dpi
const PAGE_H = 1123;

/** the site's web fonts (and their CSS variables), so the PDF uses the same script & serif */
function siteFonts() {
  let css = "";
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      for (const rule of Array.from(sheet.cssRules)) if (rule instanceof CSSFontFaceRule) css += rule.cssText + "\n";
    } catch {
      /* a stylesheet from another site — skip */
    }
  }
  const root = getComputedStyle(document.documentElement);
  const vars = ["--font-serif", "--font-script", "--font-script-s", "--font-display", "--font-deva", "--font-guru"]
    .map((v) => `${v}:${root.getPropertyValue(v) || "serif"};`)
    .join("");
  return `${css}:root{${vars}}`;
}

// corner ornaments as plain bordered boxes (the PDF renderer draws CSS borders exactly)
const corners = () => ["tl", "tr", "bl", "br"].map((c) => `<div class="corner ${c}"></div>`).join("");

/** the order PDF as a file (to save on the phone and to attach to the order email) */
export async function makeOrderPdf(html: string): Promise<Blob> {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import("jspdf"), import("html2canvas")]);

  // build the sheets in a hidden A4-wide frame, so its styles never touch the site
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${PAGE_W}px;height:${PAGE_H}px;border:0;visibility:hidden`;
  document.body.appendChild(frame);
  try {
    const doc = frame.contentDocument!;
    doc.open();
    doc.write(html);
    doc.close();
    const style = doc.createElement("style");
    style.textContent = siteFonts();
    doc.head.prepend(style);
    await Promise.all(Array.from(doc.images, (img) => (img.complete ? null : new Promise((r) => ((img.onload = r), (img.onerror = r))))));
    await doc.fonts?.ready;

    const head = doc.getElementById("sheet-head")!.innerHTML;
    const foot = doc.getElementById("sheet-foot")!.innerHTML;
    const flow = doc.getElementById("flow")!;
    // the blocks in order; pictures inside a .grid stay in a grid on whichever sheet they land
    const items: { el: Element; grid: boolean }[] = [];
    for (const child of Array.from(flow.children)) {
      if (child.classList.contains("grid")) for (const g of Array.from(child.children)) items.push({ el: g, grid: true });
      else items.push({ el: child, grid: false });
    }
    flow.remove();

    const sheets: HTMLElement[] = [];
    let body!: HTMLElement;
    const newSheet = () => {
      const s = doc.createElement("div");
      s.className = "sheet";
      s.innerHTML = `${corners()}${head}<div class="body"></div>${foot}`;
      doc.body.appendChild(s);
      sheets.push(s);
      body = s.querySelector(".body") as HTMLElement;
    };
    const place = (it: (typeof items)[number]) => {
      if (!it.grid) return body.appendChild(it.el);
      let g = body.lastElementChild;
      if (!g || !g.classList.contains("grid")) g = body.appendChild(Object.assign(doc.createElement("div"), { className: "grid" }));
      g.appendChild(it.el);
    };
    // does the last block end too close to the footer? (a small gap: the renderer draws text a touch lower than the layout)
    const overflows = () => {
      const last = body.lastElementChild;
      return !!last && last.getBoundingClientRect().bottom > body.getBoundingClientRect().bottom - 14;
    };
    const alone = () => body.children.length === 1 && (body.firstElementChild!.classList.contains("grid") ? body.firstElementChild!.children.length === 1 : true);
    newSheet();
    for (const it of items) {
      place(it);
      if (!overflows() || alone()) continue; // fits (or is too big for any sheet: leave it, it gets clipped rather than looping)
      // doesn't fit: start a new sheet — and take a lone section heading ("keep") along with it
      it.el.remove();
      const last = body.lastElementChild;
      if (last?.classList.contains("grid") && !last.children.length) last.remove();
      const kept = body.lastElementChild?.classList.contains("keep") ? body.lastElementChild : null;
      kept?.remove();
      newSheet();
      if (kept) body.appendChild(kept);
      place(it);
    }
    sheets.forEach((s, i) => {
      const pg = s.querySelector(".pg");
      if (pg) pg.textContent = `PAGE ${i + 1} OF ${sheets.length}`;
    });
    await doc.fonts?.ready;

    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();
    for (let i = 0; i < sheets.length; i++) {
      const canvas = await html2canvas(sheets[i], { scale: 2, backgroundColor: "#F9F5EF", width: PAGE_W, height: PAGE_H, windowWidth: PAGE_W, useCORS: true, logging: false });
      if (i) pdf.addPage();
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.86), "JPEG", 0, 0, pw, ph);
    }
    return pdf.output("blob");
  } finally {
    frame.remove();
  }
}

/** save a file on this device (the browser's normal download) */
export function saveFile(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function downloadOrderPdf(html: string, filename: string) {
  const blob = await makeOrderPdf(html);
  saveFile(blob, filename);
  return blob;
}
