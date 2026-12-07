// Deep layout test: loads a page like a guest, scrolls through it, and reports
//  · text that overlaps other text, · anything wider than the screen, · broken images, · script errors.
// Usage: node --experimental-websocket scripts/overlap.mjs <url> <width> <height> [lang]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const [url, W, H, lang = "en"] = process.argv.slice(2);
const port = 9750 + Math.floor(Math.random() * 200);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "ovl-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsu; for (let i = 0; i < 40 && !wsu; i++) { try { wsu = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {} if (!wsu) await sleep(250); }
const ws = new WebSocket(wsu); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); const errs = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) (pend.get(d.id)(d), pend.delete(d.id)); if (d.method === "Runtime.exceptionThrown") errs.push(d.params.exceptionDetails.exception?.description?.slice(0, 120)); };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;
await send("Runtime.enable");
await send("Emulation.setDeviceMetricsOverride", { width: +W, height: +H, deviceScaleFactor: 1, mobile: +W < 700 });
await send("Page.navigate", { url: url + (url.includes("?") ? "&" : "?") + "skip" }); await sleep(3500);
await ev(`localStorage.setItem('lang','${lang}');document.documentElement.lang='${lang}';document.documentElement.style.scrollBehavior='auto';1`);
const total = await ev("document.documentElement.scrollHeight");
const issues = new Map();
for (let y = 0; y < total; y += Math.round(+H * 0.6)) {
  await ev(`scrollTo(0,${y})`); await sleep(900);
  const found = await ev(`(() => {
    const out = [];
    const vis = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.2) return false; if (cs.position === 'fixed') return false; if (cs.position === 'sticky') return false; if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || e.classList.contains('sr-only')) return false; if (e.tagName === 'DETAILS' && !e.open && !el.closest('summary')) return false; } return true; };
    const boxes = [];
    const walker = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = walker.nextNode()); ) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement; if (!vis(el)) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      for (const b of r.getClientRects()) if (b.width > 2 && b.height > 4 && b.bottom > 0 && b.top < innerHeight) boxes.push({ b, el, t: n.textContent.trim().slice(0, 30) });
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], c = boxes[j]; if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue;
      const ox = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), oy = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
      if (ox > 4 && oy > Math.min(a.b.height, c.b.height) * 0.35) out.push('TEXT OVERLAP: "' + a.t + '"  ×  "' + c.t + '"');
    }
    for (const el of document.querySelectorAll('main *')) { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
      if (r.width && (r.right > innerWidth + 2 || r.left < -2) && cs.position !== 'fixed' && !el.closest('[class*="overflow-x-auto"],[class*="overflow-hidden"],[class*="overflow-x-clip"],[aria-hidden="true"],.deco') && el.textContent.trim() && el.children.length === 0 && vis(el)) out.push('OFF-SCREEN TEXT: "' + el.textContent.trim().slice(0, 30) + '"'); }
    for (const im of document.images) if (im.complete && im.naturalWidth === 0 && im.getBoundingClientRect().height) out.push('BROKEN IMG: ' + im.src.split('/').pop());
    return out;
  })()`);
  for (const f of found || []) issues.set(f, (issues.get(f) || 0) + 1);
}
const sw = await ev("document.documentElement.scrollWidth");
console.log(JSON.stringify({ url, W, lang, pageWidth: sw, wider: sw > +W, issues: [...issues.keys()], jsErrors: errs }));
chrome.kill(); process.exit(0);
