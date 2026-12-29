// Audits every design like a guest would, on the built site. Exits 1 if anything fails.
//   npm run build && npx next start -p 3200 &
//   npm i --no-save playwright && node scripts/audit.mjs [base-url] [theme or couple …]
// Per design: the demo shows the names at once and plays the opening only when asked (it opens on tap, unlocks scrolling and
// replays); every couple's invitation still starts with its opening, from the first paint and without Softmond's bars. In every colour,
// on small / normal phones, tablet and desktop, in both languages: overlapping or cut-off text, sideways scrolling,
// broken pictures, invisible buttons and script errors; plus colour contrast of every palette.
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
const { chromium } = createRequire(import.meta.url)("playwright");

const [base = "http://localhost:3200", ...only] = process.argv.slice(2);
const src = fs.readFileSync("src/lib/themes.ts", "utf8");
const themes = src.split(/\n  \{\n    id: "/).slice(1).map((b) => ({
  id: b.slice(0, b.indexOf('"')),
  colors: [...b.matchAll(/\{ id: "([a-z-]+)", name: "[^"]+", dark: \w+, palette: \{([^}]+)\}/g)].map((m) => ({ id: m[1], p: Object.fromEntries([...m[2].matchAll(/(\w+): "([\d ]+)"/g)].map((x) => [x[1], x[2].split(" ").map(Number)])) })),
})).filter((t) => !only.length || only.includes(t.id));

const problems = [];
const report = (where, what) => problems.push(`${where}: ${what}`);

/* ---- colours ---- */
const lum = (c) => c.map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const t of themes) for (const c of t.colors) for (const [fg, bg, min] of [["ink", "ivory", 4.5], ["ink", "paper", 4.5], ["inkSoft", "ivory", 4.5], ["inkSoft", "paper", 4.5], ["primary", "ivory", 4.5], ["primary", "paper", 4.5], ["ivory", "primary", 4.5], ["primaryLight", "paper", 3], ["accentDeep", "ivory", 3], ["onArt", "onArtFill", 4.5]]) {
  const r = ratio(c.p[fg], c.p[bg]);
  if (r < min) report(`${t.id}/${c.id}`, `contrast ${fg} on ${bg} is ${r.toFixed(2)} (needs ${min})`);
}

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const open = async (w, h, lang, opts = {}) => {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
  // maps and analytics are other people's servers: not part of this test
  await ctx.route((u) => u.origin !== new URL(base).origin, (r) => r.abort());
  await ctx.addInitScript((l) => { try { localStorage.setItem("lang", l); } catch {} }, lang);
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message.slice(0, 160)));
  page.on("console", (m) => m.type() === "error" && !/ERR_FAILED|Failed to load resource/.test(m.text()) && errs.push(m.text().slice(0, 160)));
  page.on("response", (r) => r.status() >= 400 && r.url().startsWith(base) && errs.push(`${r.status()} ${r.url()}`));
  return { ctx, page, errs };
};

const inspect = () => {
  const out = new Set();
  const root = document.querySelector(".theme-root");
  const hidden = (el) => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.2 || s.position === "fixed" || s.clip === "rect(0px, 0px, 0px, 0px)" || e.classList.contains("sr-only")) return true; } return false; };
  const boxes = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) {
    const t = n.textContent.trim(), el = n.parentElement;
    if (!t || /^(SCRIPT|STYLE)$/.test(el.tagName) || hidden(el)) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    // script and Devanagari fonts have boxes much taller than their line: judge overlaps by the line
    const line = parseFloat(getComputedStyle(el).lineHeight) || Infinity;
    const inSlider = el.closest('[class*="overflow-x-auto"]');
    for (const b of r.getClientRects()) {
      if (b.width < 3 || b.height < 5) continue;
      const cut = Math.max(0, b.height - line) / 2;
      if (!el.closest("[role=timer]")) boxes.push({ b: { left: b.left, right: b.right, top: b.top + cut, bottom: b.bottom - cut, height: b.height - cut * 2 }, el, t: t.slice(0, 32) });
      if (!inSlider && (b.right > innerWidth + 1 || b.left < -1)) out.add(`text off screen: "${t.slice(0, 32)}"`);
    }
    const s = getComputedStyle(el), btn = el.closest("a,button");
    const bg = btn && getComputedStyle(btn);
    if (bg && bg.backgroundImage === "none" && bg.backgroundColor === s.color) out.add(`invisible label: "${t.slice(0, 32)}"`);
  }
  boxes.sort((a, b) => a.b.top - b.b.top);
  boxes.forEach((a, i) => { for (let j = i + 1; j < boxes.length && boxes[j].b.top < a.b.bottom; j++) { const c = boxes[j];
    if (a.el === c.el || a.el.contains(c.el) || c.el.contains(a.el)) continue;
    const ox = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), oy = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top);
    if (ox > 4 && oy > Math.min(a.b.height, c.b.height) * 0.4) out.add(`text overlaps: "${a.t}" × "${c.t}"`); } });
  for (const im of document.images) if (im.complete && !im.naturalWidth && im.getBoundingClientRect().height) out.add(`broken picture: ${im.src.split("/").pop()}`);
  if (document.documentElement.scrollWidth > innerWidth + 1) out.add(`scrolls sideways: ${document.documentElement.scrollWidth} > ${innerWidth}`);
  return [...out];
};

async function layout(t, c, [w, h, lang]) {
  const where = `${t.id}/${c.id} ${w}px ${lang}`;
  const { ctx, page, errs } = await open(w, h, lang);
  await page.goto(`${base}/demo/${t.id}/?color=${c.id}&skip`, { waitUntil: "load" });
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = "auto";
    await document.fonts.ready;
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.5) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 70)); }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(1900); // let the entrances settle
  if ((await page.getAttribute(".theme-root", "data-color")) !== c.id) report(where, "colour option not applied");
  for (const p of await page.evaluate(inspect)) report(where, p);
  errs.forEach((e) => report(where, `script error: ${e}`));
  await ctx.close();
}

/** as in the home page's phone: the demo starts with its opening and waits for a tap, the way a couple's guests see it */
const asGuest = (ctx) => ctx.addInitScript(() => new MutationObserver((_, o) => { if (document.documentElement) { document.documentElement.dataset.framed = ""; o.disconnect(); } }).observe(document, { childList: true }));

/** an ordinary visit to a demo: names, price and buttons at once; the opening plays from its button and opens by itself */
async function demo(t) {
  const where = `${t.id} demo`;
  const { ctx, page, errs } = await open(390, 844, "en");
  await page.goto(`${base}/demo/${t.id}/`, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  const dialog = page.getByRole("dialog", { name: "Wedding invitation" });
  if (await dialog.count()) report(where, "the opening stands in front of the names");
  for (const [what, sel] of [["WhatsApp button", "[data-demo-foot] a[href*='wa.me']"], ["order button", "[data-demo-foot] a[href*='/order']"]]) {
    const b = await page.locator(sel).boundingBox();
    if (!b || b.y < 0 || b.y + b.height > 844) report(where, `${what} not on the first screen`);
  }
  await page.getByRole("button", { name: "Play animation" }).click({ timeout: 5000 }).catch(() => report(where, "no button for the opening"));
  await dialog.waitFor({ state: "attached", timeout: 3000 }).catch(() => report(where, "the opening does not play"));
  await dialog.waitFor({ state: "detached", timeout: 12000 }).catch(() => report(where, "the opening does not end by itself"));
  errs.forEach((e) => report(where, `script error: ${e}`));
  await ctx.close();
}

/** a couple's invitation: closed from the first paint, opens on a tap, and nothing of Softmond's shop on it */
async function couple(slug) {
  const { ctx, page, errs } = await open(390, 844, "en");
  await page.goto(`${base}/${slug}/`, { waitUntil: "commit" });
  const dialog = page.getByRole("dialog", { name: "Wedding invitation" });
  await dialog.waitFor({ state: "attached" });
  if ((await dialog.evaluate((e) => +getComputedStyle(e).opacity)) < 1) report(slug, "the page shows before the opening covers it");
  await page.waitForTimeout(2500);
  await dialog.locator("[data-open]").or(dialog.getByRole("button", { name: /open|seal/i })).last().click({ timeout: 5000 }).catch((e) => report(slug, `cannot tap: ${e.message.split("\n")[0]}`));
  await dialog.waitFor({ state: "detached", timeout: 7000 }).catch(() => report(slug, "does not open"));
  if (await page.locator("[data-demo-bar], [data-demo-foot], [data-demo-only], a[href*='/order']").count()) report(slug, "shows Softmond's order bar");
  if (await page.evaluate(() => "dataLayer" in window)) report(slug, "analytics runs on a couple's invitation");
  errs.forEach((e) => report(slug, `script error: ${e}`));
  await ctx.close();
}

async function opening(t, reduced) {
  const where = `${t.id} opening${reduced ? " (reduced motion)" : ""}`;
  const { ctx, page, errs } = await open(390, 844, "en", reduced ? { reducedMotion: "reduce" } : {});
  await asGuest(ctx);
  await page.goto(`${base}/demo/${t.id}/?to=Sharma%20Ji`, { waitUntil: "commit" });
  const dialog = page.getByRole("dialog", { name: "Wedding invitation" });
  await dialog.waitFor({ state: "attached" });
  await page.waitForTimeout(3000);
  if (!/Sharma Ji/.test(await dialog.innerText())) report(where, "guest name missing");
  for (const p of (await page.evaluate(() => { const d = document.querySelector("[role=dialog]"); return [...d.querySelectorAll("p,button")].filter((e) => { const r = e.getBoundingClientRect(); return e.innerText?.trim() && r.height && (r.right > innerWidth + 1 || r.left < -1 || r.bottom > innerHeight + 1); }).map((e) => e.innerText.trim().slice(0, 30)); }))) report(where, `cut off: "${p}"`);
  const shut = async () => { try { await dialog.waitFor({ state: "detached", timeout: 7000 }); return true; } catch { return false; } };
  const button = dialog.locator("[data-open]").or(dialog.getByRole("button", { name: /open|seal/i })).last();
  await button.click({ timeout: 5000 }).catch((e) => report(where, `cannot tap: ${e.message.split("\n")[0]}`));
  if (!(await shut())) report(where, "does not open");
  if ((await page.evaluate(() => document.documentElement.style.overflow)) === "hidden") report(where, "page stays locked");
  if (!reduced) {
    await page.evaluate(() => window.dispatchEvent(new Event("replay-invite")));
    await page.waitForTimeout(1500);
    if (!(await dialog.count())) report(where, "replay does not close it again");
    await page.keyboard.press("Tab");
    await dialog.locator("[data-open]").or(dialog.getByRole("button", { name: /open|seal/i })).last().press("Enter").catch(() => report(where, "no keyboard access"));
    if (!(await shut())) report(where, "does not open from the keyboard");
  }
  errs.forEach((e) => report(where, `script error: ${e}`));
  await ctx.close();
}

/** First Dance: every way through the glitter, and what happens when the microphone is refused */
async function glitter() {
  // the test microphone plays loud noise, like a breath
  const wav = `${os.tmpdir()}/audit-breath.wav`, n = 16000 * 4, pcm = Buffer.alloc(44 + n * 2);
  pcm.write("RIFF", 0); pcm.writeUInt32LE(36 + n * 2, 4); pcm.write("WAVEfmt ", 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(16000, 24); pcm.writeUInt32LE(32000, 28); pcm.writeUInt16LE(2, 32); pcm.writeUInt16LE(16, 34); pcm.write("data", 36); pcm.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) pcm.writeInt16LE(Math.round((Math.random() * 2 - 1) * 16000), 44 + i * 2);
  fs.writeFileSync(wav, pcm);
  const mic = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-audio-capture=${wav}`] });
  const run = async (name, permissions, act) => {
    const ctx = await mic.newContext({ viewport: { width: 390, height: 844 }, permissions });
    await ctx.route((u) => u.origin !== new URL(base).origin, (r) => r.abort());
    // remember every microphone stream, to see that it is switched off again
    await ctx.addInitScript(() => { window.mics = []; const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async (c) => { const s = await get(c); window.mics.push(s); return s; }; });
    await asGuest(ctx);
    const page = await ctx.newPage();
    await page.goto(`${base}/demo/first-dance/`, { waitUntil: "load" });
    await page.waitForTimeout(700);
    const dialog = page.getByRole("dialog", { name: "Wedding invitation" });
    const gone = () => dialog.waitFor({ state: "detached", timeout: 7000 }).then(() => true, () => false);
    await act(page, dialog, gone).catch((e) => report(`first-dance ${name}`, e.message.split("\n")[0]));
    await ctx.close();
  };
  await Promise.all([
    run("tap", [], async (page, _, gone) => {
      if (await page.evaluate(() => window.mics.length)) report("first-dance tap", "asks for the microphone by itself");
      await page.mouse.click(60, 700);
      if (!(await gone())) report("first-dance tap", "does not open");
    }),
    run("swipe", [], async (page, dialog, gone) => {
      await page.mouse.move(40, 120); await page.mouse.down(); await page.mouse.move(340, 130, { steps: 6 }); await page.mouse.up();
      await page.waitForTimeout(400);
      if (await dialog.locator("canvas").evaluate((c) => c.classList.contains("opacity-0"))) report("first-dance swipe", "one short swipe already opens it");
      await page.mouse.down();
      for (let y = 160; y < 800; y += 70) { await page.mouse.move(350, y, { steps: 3 }); await page.mouse.move(40, y + 35, { steps: 5 }); }
      await page.mouse.up();
      if (!(await gone())) report("first-dance swipe", "does not open");
    }),
    run("blow", ["microphone"], async (page, dialog, gone) => {
      await dialog.getByRole("button", { name: /blow/i }).click();
      if (!(await gone())) report("first-dance blow", "does not open");
      const live = await page.evaluate(() => [window.mics.length, window.mics.flatMap((s) => s.getTracks()).filter((t) => t.readyState === "live").length]);
      if (live[0] !== 1 || live[1]) report("first-dance blow", `microphone streams ${live[0]}, still on ${live[1]}`);
    }),
    run("microphone refused", [], async (page, dialog, gone) => {
      await page.evaluate(() => { navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("no", "NotAllowedError")); });
      await dialog.getByRole("button", { name: /blow/i }).click();
      await dialog.getByText("The microphone is off").waitFor({ timeout: 3000 });
      await dialog.getByRole("button", { name: /open/i }).click();
      if (!(await gone())) report("first-dance microphone refused", "does not open");
    }),
  ]);
  await mic.close();
}

/** a demo opened from a page that was scrolled down starts at its top, on phones and desktop */
async function fromTheTop([w, h]) {
  const { ctx, page } = await open(w, h, "en");
  await page.goto(`${base}/`, { waitUntil: "load" });
  await page.waitForTimeout(600);
  const card = page.locator("#designs article").nth(8).locator("a").first();
  await card.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await page.waitForTimeout(400);
  const from = await page.evaluate(() => scrollY);
  await card.click();
  await page.waitForURL(/\/demo\//);
  await page.waitForTimeout(900);
  const y = await page.evaluate(() => scrollY);
  if (from < 100) report(`home ${w}`, "was not scrolled, so this check says nothing");
  if (y > 0) report(`demo from the home page ${w}`, `opens ${Math.round(y)}px down instead of at its top`);
  await ctx.close();
}

const jobs = themes.flatMap((t) => [
  () => demo(t), () => opening(t, false), () => opening(t, true),
  ...t.colors.map((c) => () => layout(t, c, [390, 844, "en"])),
  ...[[320, 640, "en"], [390, 844, "hi"], [768, 1024, "hi"], [1440, 900, "en"]].map((v) => () => layout(t, t.colors[0], v)),
]);
if (themes.some((t) => t.id === "first-dance")) jobs.unshift(glitter);
if (themes.length) jobs.unshift(() => fromTheTop([390, 844]), () => fromTheTop([1440, 900]));
const couples = [...fs.readFileSync("src/data/couples.ts", "utf8").matchAll(/^\s*slug: "([a-z0-9-]+)"/gm)].map((m) => m[1]);
jobs.unshift(...couples.filter((s) => !only.length || only.includes(s)).map((s) => () => couple(s)));
const total = jobs.length;
await Promise.all(Array.from({ length: +(process.env.WORKERS ?? 8) }, async () => { for (let j; (j = jobs.shift()); ) await j().catch((e) => problems.push(`audit: ${e.message.split("\n")[0]}`)); }));
await browser.close();
console.log(problems.sort().join("\n") || "no problems");
console.log(`\n${themes.length} designs, ${total} page checks, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
