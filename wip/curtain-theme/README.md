# Curtain theme: sources and notes

The five designs below are built and live in `src/components/scene/`, with their pictures and films in `public/scene/`. This folder keeps the source artwork and how it was made; the site does not use it.

## What is being built

1. **First Dance** (`first-dance`, working name): one modern, faith-neutral design for Hindu and Christian couples.
   Glitter screen (blow, swipe or tap) → red velvet curtain parts → a couple spins on a glowing round stage in a light beam →
   the names write themselves → a very plain dark page with two large photos.
   Our own artwork, wording and name; don't reuse the name or couple from the reel that inspired it.
2. **Shiv–Parvati**, **Radha–Krishna**, **Mandir** and **Ram–Sita**: four designs that share one build, each on its own full-screen painting.
3. Later: a save-the-date design with a vintage car on a palm-lined road.

## State

| Part | State |
| --- | --- |
| Dance film, phone (900×1600) and desktop (1600×900), 8 s loops | done: `film/dance-master.mp4`, `film/dance-wide-master.mp4` |
| Velvet curtain panel | drawn: `film/vel/t0.png` (from `film/velvet.frag`); slightly bright, darken by about a quarter |
| Couple cut-outs | done: `photo/cutout/1–6.png` |
| Sixteen devotional drawings, cut and trimmed | done: `art/out/<shiv\|krishna\|mandir\|ram>_<5–8>.png` |
| Glitter screen, curtain opening, handwritten names, pages | done: `src/components/scene/` |
| Theme registration, demos, previews | done |
| Build, type check, phone and desktop checks | done: `scripts/audit.mjs` checks every design |
| Save-the-date with a vintage car | not started |

`film/dance.mp4` and `film/dance-wide.mp4` are the first encodes and have a pink cast: use the `-master` files.
Sets 7 and 8 of the drawings are clean on dark backgrounds; some of 5 and 6 (Krishna, Ram) show a pale haze there, so keep those for light palettes.

## Folders

- `film/`: the photo-based film (current). `film.frag` is the scene, `prep.cjs` builds the pose textures, `render.mjs` renders frames in headless Chrome, `loop.sh name W H AA frames` makes a loop.
- `dance-3d/`: an earlier, fully drawn 3D couple (superseded), and `murti.frag`, untested drafts of the four devotional scenes.
- `photo/`: the couple photos, cut-outs and the macOS cut-out tool. 5 (dip) and 6 (from above) are meant as large page photos.
- `art/`: the paintings. `in/1–4` are the full-screen scenes (Shiv, Krishna, Mandir, Ram); `in/5–8` are the sheets of drawings.

Rendering needs a Mac with Google Chrome, ffmpeg and Node 20+. Run the `art/*.cjs` scripts from this folder. The finished clips don't need rendering again.

## How it is wired

- `art.scene` in `src/lib/themes.ts` holds each design's film or painting: curtain colour, lamp positions (in % of the painting), mist and the words on the curtain.
- `layout.opening: "scene"` → `SceneOpening.tsx` (velvet) and `GlitterScreen.tsx` (First Dance only). The page itself → `SceneInvitation.tsx`.
- The velvet panels in `public/scene/velvet-*.webp` are `film/vel/t0.png`, darkened and dyed.

Before launch, confirm the photos and paintings are ones the business may use.
