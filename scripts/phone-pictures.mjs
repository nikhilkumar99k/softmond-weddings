/**
 * Makes the phone version of every design's first picture: public/phone/… (used by the demos on screens up to 640px,
 * see src/components/FirstPicture.tsx), and of every design card's picture (public/phone/thumb, five to a row on the home page).
 * Run it after adding a design, replacing its hero picture or shooting its card picture again:
 *   node scripts/phone-pictures.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const themes = fs.readFileSync("src/lib/themes.ts", "utf8");
const worlds = fs.readFileSync("src/components/world/worlds.ts", "utf8");
const all = (re, text) => [...new Set([...text.matchAll(re)].map((m) => m[1]))];
const list = [
  // the crests are wider than the screen on purpose, so they need more pixels than the other frames
  ...all(/frame: \{ kind: "[a-z]+", art: "([a-z0-9_]+)"/g, themes).map((f) => [`art/${f}.webp`, f.includes("crest_plaque") ? 900 : 680]),
  ...all(/scene: \{ kind: "painting"[^}]*? art: "([a-z-]+)"/g, themes).map((f) => [`scene/${f}.webp`, 820]),
  ...all(/scene: \{ art: "([a-z-]+)"/g, worlds).map((f) => [`worlds/${f}.webp`, 820]),
  ...fs.readdirSync("public/themes/thumb").filter((f) => f.endsWith(".webp")).map((f) => [`themes/thumb/${f}`, 240]),
];
let total = 0;
for (const [file, width] of list) {
  const out = path.join("public/phone", file.replace("themes/", ""));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const buf = await sharp(path.join("public", file)).resize({ width, withoutEnlargement: true }).webp({ quality: 66, alphaQuality: 60, effort: 6, smartSubsample: true }).toBuffer();
  fs.writeFileSync(out, buf);
  total += buf.length;
  console.log(`${Math.round(buf.length / 1000)} KB`.padStart(7), out);
}
console.log(`${list.length} pictures, ${Math.round(total / 1000)} KB`);
