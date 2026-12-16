// Small copies of design previews for the home page's design strip: public/themes/<id>-<colour>.jpg -> public/themes/thumb/<id>-<colour>.webp (360 px wide, ~25 KB).
// Usage: node scripts/thumbs.mjs royal-palace-classic mehfil-emerald …   (the page falls back to the full .jpg for any design without one)
import sharp from "sharp";

for (const name of process.argv.slice(2)) {
  const out = await sharp(`public/themes/${name}.jpg`).resize({ width: 360 }).webp({ quality: 72 }).toFile(`public/themes/thumb/${name}.webp`);
  console.log(name, `${out.width}x${out.height}`, `${Math.round(out.size / 1024)} KB`);
}
