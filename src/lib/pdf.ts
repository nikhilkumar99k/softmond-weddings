/**
 * Turns the order's printable HTML into a real PDF file and downloads it on this device.
 * The page is drawn by the browser itself (so हिंदी / ਪੰਜਾਬੀ names come out right), then cut into A4 pages.
 * The two libraries load only when a PDF is made, so they never slow the site down.
 */
export async function downloadOrderPdf(html: string, filename: string) {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import("jspdf"), import("html2canvas")]);

  // draw the order in a hidden A4-wide frame, so its styles never touch the site
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;left:-10000px;top:0;width:794px;height:1123px;border:0;visibility:hidden";
  document.body.appendChild(frame);
  try {
    const doc = frame.contentDocument!;
    doc.open();
    doc.write(html);
    doc.close();
    await Promise.all(Array.from(doc.images, (img) => (img.complete ? null : new Promise((r) => ((img.onload = r), (img.onerror = r))))));
    await doc.fonts?.ready;

    const canvas = await html2canvas(doc.body, { scale: 2, backgroundColor: "#ffffff", windowWidth: 794, useCORS: true, logging: false });
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const pw = pdf.internal.pageSize.getWidth();
    const ph = pdf.internal.pageSize.getHeight();
    const slice = Math.floor((canvas.width * ph) / pw); // one A4 page, in canvas pixels
    for (let y = 0, page = 0; y < canvas.height; y += slice, page++) {
      const part = document.createElement("canvas");
      part.width = canvas.width;
      part.height = Math.min(slice, canvas.height - y);
      part.getContext("2d")!.drawImage(canvas, 0, y, part.width, part.height, 0, 0, part.width, part.height);
      if (page) pdf.addPage();
      pdf.addImage(part.toDataURL("image/jpeg", 0.88), "JPEG", 0, 0, pw, (part.height * pw) / part.width);
    }
    pdf.save(filename);
  } finally {
    frame.remove();
  }
}
