// Screenshots each theme demo as it looks on a phone → public/themes/<id>.jpg (used by the theme gallery).
// Usage (dev server running on :3100):  node --experimental-websocket scripts/shoot-previews.mjs [base-url]
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";

const BASE = process.argv[2] ?? "http://localhost:3100";
// every theme × colour option, read from src/lib/themes.ts
const src = fs.readFileSync("src/lib/themes.ts", "utf8");
const DESIGNS = [];
for (const block of src.split(/\n  \{\n    id: "/).slice(1)) {
  const t = block.slice(0, block.indexOf('"'));
  for (const m of block.matchAll(/\{ id: "([a-z-]+)", name: "[^"]+", dark:/g)) DESIGNS.push([t, m[1]]);
}
// ONLY=first-dance,mandir shoots just those designs; CHROME=/path/to/chrome where Chrome is not in the Mac's Applications folder
// OPENINGS=1 shoots the closed doors / curtains / card instead → public/themes/opening/<id>-<colour>.webp (the demo's "Opening animation dekhein")
// THUMBS=1 shoots the design cards' pictures: names and date in one 3:4 picture → public/themes/thumb/<id>-<colour>.webp
// optional sharding (SHARD=2/4 runs every 4th design starting at the 2nd) and ONLY_MISSING=1 to skip saved ones
const [shardK, shardN] = (process.env.SHARD ?? "0/1").split("/").map(Number);
const only = process.env.ONLY?.split(",");
const TODO = DESIGNS.filter((d) => !only || only.includes(d[0])).filter((d, i) => i % shardN === shardK && !(process.env.ONLY_MISSING && fs.existsSync(`public/themes/${d[0]}-${d[1]}.jpg`) && fs.statSync(`public/themes/${d[0]}-${d[1]}.jpg`).mtimeMs > Date.now() - 3 * 3600_000));
const openings = !!process.env.OPENINGS;
if (openings) fs.mkdirSync("public/themes/opening", { recursive: true });
const port = 9600 + Math.floor(Math.random() * 300);
const prof = fs.mkdtempSync(path.join(os.tmpdir(), "previews-"));
const chrome = spawn(process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [...(process.env.CHROME ? ["--no-sandbox"] : []), "--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let url;
for (let i = 0; i < 40 && !url; i++) {
  try {
    url = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl;
  } catch {}
  if (!url) await sleep(250);
}
const ws = new WebSocket(url);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const pending = new Map();
ws.onmessage = (m) => {
  const d = JSON.parse(m.data);
  if (d.id && pending.has(d.id)) (pending.get(d.id)(d), pending.delete(d.id));
};
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (e) => (await send("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 737, deviceScaleFactor: 2, mobile: true });
for (const [t, c] of openings ? TODO : []) {
  await send("Page.navigate", { url: `${BASE}/demo/${t}/?color=${c}` });
  await sleep(400);
  // wait until the page has come alive (React has taken it over)
  await ev(`(async()=>{for(let i=0;i<60;i++){const b=document.querySelector('[data-music-toggle]');if(b&&Object.keys(b).some(k=>k.startsWith('__reactProps')))break;await new Promise(r=>setTimeout(r,100))}await new Promise(r=>setTimeout(r,300))})()`);
  // as in the home page's phone: without the demo bars, and closed until someone opens it
  await ev(`document.documentElement.dataset.framed="";window.dispatchEvent(new Event("replay-invite"));document.head.insertAdjacentHTML('beforeend','<style>[data-music-toggle],nextjs-portal{display:none!important}</style>');document.fonts.ready.then(()=>1)`);
  await sleep(2400);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const out = `public/themes/opening/${t}-${c}.webp`;
  await sharp(Buffer.from(shot.result.data, "base64")).resize(300).webp({ quality: 68 }).toFile(out);
  console.log("saved", out);
}
const thumbs = !!process.env.THUMBS;
if (thumbs) await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 570, deviceScaleFactor: 2, mobile: true });
for (const [t, c] of thumbs ? TODO : []) {
  await send("Page.navigate", { url: `${BASE}/demo/${t}/?color=${c}` });
  await sleep(1800);
  // the demo's first screen without the bars, the menu, the music button and the dev server's badge
  await ev(`document.head.insertAdjacentHTML('beforeend','<style>.theme-root[data-demo]{--demo-bar:0px!important;--demo-foot:0px!important}[data-demo-bar],[data-demo-foot],[data-music-toggle],[data-demo] nav,[data-demo] header,nextjs-portal{display:none!important}</style>');document.fonts.ready.then(()=>1)`);
  await ev(`new Promise((r)=>{const v=document.querySelector("#home video");if(!v)return r();v.pause();v.onseeked=()=>setTimeout(r,200);v.currentTime=3.5;setTimeout(r,2500)})`);
  await sleep(900);
  const shot = await send("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 50, width: 390, height: 520, scale: 1 } });
  const out = `public/themes/thumb/${t}-${c}.webp`;
  await sharp(Buffer.from(shot.result.data, "base64")).resize(360).webp({ quality: 72 }).toFile(out);
  console.log("saved", out);
}
for (const [t, c] of openings || thumbs ? [] : TODO) {
  await send("Page.navigate", { url: `${BASE}/demo/${t}/?color=${c}&skip` });
  await sleep(3000);
  // hide the demo pill and the floating buttons, then let the hero animations finish
  await ev(`document.querySelectorAll('[data-demo-pill], [data-music-toggle], button[aria-label="Back to top"]').forEach(e=>e.style.visibility='hidden');document.fonts.ready.then(()=>1)`);
  await ev(`window.scrollTo(0, Math.max(0, document.querySelector('#home h1').getBoundingClientRect().top + scrollY - (document.querySelector(".scene-painting, .world-hero") ? 737 : 300)))`);
  await sleep(2500);
  // First Dance: stop its film on a clear pose, not mid-spin
  await ev(`new Promise((r)=>{const v=document.querySelector("#home video");if(!v)return r();v.pause();v.onseeked=()=>setTimeout(r,200);v.currentTime=3.5;setTimeout(r,2500)})`);
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const out = `public/themes/${t}-${c}.jpg`;
  await sharp(Buffer.from(shot.result.data, "base64")).resize(600).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
  // the theme's first colour is also its plain preview (order form, hero)
  if (DESIGNS.find((d) => d[0] === t)[1] === c) fs.copyFileSync(out, `public/themes/${t}.jpg`);
  console.log("saved", out);
}
chrome.kill();
process.exit(0);
