# Softmond Weddings

Wedding invitation websites as a service: `wedding-invitation.softmond.com`.
It is a static Next.js site (₹0 to host), with:

| Page | What it is |
| --- | --- |
| `/` | Landing page: theme gallery, how it works, pricing, FAQ, WhatsApp button |
| `/demo/<theme>` | Live demo of each of the 35 templates (made-up couples) |
| `/start/` | The page for Instagram ads: the offer and four designs (chosen in `src/app/start/page.tsx`). Hidden from search. Put `utm_source`, `utm_medium` and `utm_campaign` on the ad link and they arrive with the order, under "Came from" in the order sheet |
| `/order` | Order form in two steps (design, names, WhatsApp number and date; then review and pay with Razorpay). Parents, events, venues and photos are asked after payment |
| `/<slug>` | A paying couple's invitation, e.g. `/aarav-weds-isha` |
| `/policies` | Refund, privacy and terms |

## Run locally

```bash
npm install
npm run dev -- -p 3100      # http://localhost:3100
npm run build && npm start  # production build, like Vercel
```

## Where things live

| What | File |
| --- | --- |
| Business details (email, WhatsApp, UPI, prices, delivery days) | `src/lib/site.ts` |
| The 35 templates: artwork, layout, flowers, colours (order = gallery order; the first is the hero product) | `src/lib/themes.ts` |
| Demo couples (made up) | `src/data/demos.ts` |
| **Real couples (one per order)** | `src/data/couples.ts` |
| Turns a short description into a full invitation (dates, Hindi labels, story…) | `src/data/make.ts` |
| Invitation sections | `src/components/sections/*` |
| Order form | `src/components/order/OrderForm.tsx`, `src/lib/order.ts` |
| Order backend (Google Sheet + emails) | `apps-script/` (see its README) |

## Faiths & languages

| Kind | Templates | Blessing | Second language |
| --- | --- | --- | --- |
| Hindu / North Indian | Royal Palace, Varmala, Haldi Marigold, Royal Peacock, Heirloom… | Shri Ganeshaya Namah | हिंदी |
| South Indian | Kalyanam, Kasavu | Shri Ganeshaya Namah | हिंदी |
| Nikah | Noor, Mehfil, Qubool Hai, Shab-e-Noor | Bismillah | हिंदी — Nikah artwork only, roses & jasmine (no marigold, kalash or thali) |
| Punjabi / Sikh | Phulkari (Anand Karaj), Kaleera | ੴ (Sikh) or Ganesh | ਪੰਜਾਬੀ — set `lang: "pa"` and write every `…Hi` field in Gurmukhi |
| Christian | Chapel, Ever After, Cathedral | 1 Corinthians 13:4 | none — `lang: "en"` hides the language switch |

UI labels are written once in Hindi; on Punjabi invitations `src/lib/punjabi.ts` turns them into proper Punjabi.
Art that no painting exists for (chapel window, cross wreath, bells, phulkari) was drawn by `design-assets/tools/draw-art.mjs` (kept on this Mac only).

## Delivering an order

1. Open the order email (or the Google Sheet row).
2. In `src/data/couples.ts`, copy the example entry and fill it in. The slug is the page address (`rohan-weds-ananya`) and the theme is the one the couple chose.
3. Optionally add the couple's song as `public/audio/<slug>.m4a` (about 64 kbps, so it stays under 2 MB; .mp3 works too) and set `music: "/audio/<slug>.m4a"`.
4. Run `npm run dev` and check `http://localhost:3100/<slug>` on phone size.
5. Build and deploy, then use **Softmond → Mark delivered** in the sheet to email the link.

## Adding a theme's own artwork

Themes 2–6 currently use the Royal Palace artwork in their own colours (shown as "New art soon").
To give one its own look:

1. Put that theme's JPEGs in `design-assets/<theme-id>/`: gate, name plaque, corners, divider, small florals and event pictures.
2. Cut them out to transparent WebP in `public/art/` (same as the Royal Palace art) and register them in `src/components/Art.tsx`.
3. Point the theme at its art, then set `placeholder: false` in `src/lib/themes.ts`.
4. With the dev server running, refresh the gallery pictures:
   `node --experimental-websocket scripts/shoot-previews.mjs`

## Hosting — live at https://wedding-invitation.softmond.com

Vercel project `softmond-weddings`, connected to GitHub `nikhilkumar99k/softmond-weddings`.
Every push to `main` builds and goes live by itself — there is nothing else to run.

- **Order emails** come from `src/app/api/order` (a small server route) and are sent from we.softmond@gmail.com.
  Set `GMAIL_APP_PASSWORD` in Vercel → Settings → Environment Variables (the owner types it there; never put it in the code), then redeploy.
  Each order sends one email to the customer (order PDF, payment screenshot, attachments), blind-copied to Softmond.
  Until the password is set, or if sending ever fails, orders still go through by WhatsApp with the downloaded order PDF.
  Local test without sending: put `MAIL_DRY_RUN=/some/folder` in `.env.local` — emails are written there as `.eml` files.
- **Order sheet** (free order log): every order also becomes one row in a Google Sheet.
  1. New Google Sheet → Extensions → Apps Script → paste `apps-script/Sheet.gs` → Save.
  2. Deploy → New deployment → Web app · Execute as: Me · Who has access: Anyone → Authorize → copy the `/exec` URL.
  3. Vercel → Settings → Environment Variables → `SHEET_WEBHOOK_URL` = that URL → redeploy.
  Rows go to the "Orders" tab; columns are matched by name, so you can add your own columns (e.g. "Delivered link").
  Local test with the real sheet and email: put both `GMAIL_APP_PASSWORD` and `SHEET_WEBHOOK_URL` in `.env` (git-ignored), then `npm run build && npm start`.
  After editing the script, use Deploy → Manage deployments → edit → New version, so the URL stays the same.
- DNS: GoDaddy CNAME `wedding-invitation` → the `vercel-dns` target shown in Vercel → Settings → Domains.
- The free (Hobby) plan is for non-commercial use; move to Vercel Pro (or Cloudflare Pages) if that matters.

## The eight worlds

Royal Rajasthan, The Ruby Hour, Sacred Mandir, Enchanted Forest, Ivory Palace, Midnight Royal, Cherry Blossom and Road to Forever share one page, `src/components/world/`:

- `worlds.ts` – what each world is made of: scene, front pieces, petals or fireflies, opening length, event heading
- `Openings.tsx` – the eight openings; every opening button carries `data-open`
- `WorldHero.tsx`, `WorldInvitation.tsx` – the scene guests walk into, and the sections
- `RoadScene.tsx`, `TempleScene.tsx` – the two scenes that are drawn in code
- `public/worlds/` – pictures and cut-outs

Colours are in `src/lib/themes.ts` (`art.world`), lettering in `src/app/layout.tsx` and the "eight worlds" part of `src/app/globals.css`.
