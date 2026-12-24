# Curtain theme: work in progress

Unfinished work for five new invitation designs. **Nothing here is wired into the site yet**: `src/` and `public/` are unchanged on this branch.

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
| Glitter screen, curtain opening, handwritten names, pages | not started |
| Theme registration, demos, previews | not started |
| Build, type check, phone and desktop checks | not run (no site code yet) |

`film/dance.mp4` and `film/dance-wide.mp4` are the first encodes and have a pink cast: use the `-master` files.
Sets 7 and 8 of the drawings are clean on dark backgrounds; some of 5 and 6 (Krishna, Ram) show a pale haze there, so keep those for light palettes.

## Folders

- `film/`: the photo-based film (current). `film.frag` is the scene, `prep.cjs` builds the pose textures, `render.mjs` renders frames in headless Chrome, `loop.sh name W H AA frames` makes a loop.
- `dance-3d/`: an earlier, fully drawn 3D couple (superseded), and `murti.frag`, untested drafts of the four devotional scenes.
- `photo/`: the couple photos, cut-outs and the macOS cut-out tool. 5 (dip) and 6 (from above) are meant as large page photos.
- `art/`: the paintings. `in/1–4` are the full-screen scenes (Shiv, Krishna, Mandir, Ram); `in/5–8` are the sheets of drawings.

Rendering needs a Mac with Google Chrome, ffmpeg and Node 20+. Run the `art/*.cjs` scripts from this folder. The finished clips don't need rendering again.

## Plan

**Opening** (`layout.opening: "glitter"` in `src/lib/themes.ts`, handled in `src/components/Envelope.tsx`)
- Canvas glitter wiped by swiping; a tap clears it. Ask for the microphone only after the guest taps a button, and always leave tapping as the way through.
- Two velvet panels slide apart. Keep the overlay see-through so the one video in the first section shows behind it.
- Pause the 10-second auto-open while the microphone is listening.

**Page** (`layout.page: "dance"`)
- Muted, inline, looping video with a poster; the poster alone when reduced motion is on.
- Names at the top, date and venue below the stage; then story, countdown, events, families, venue, closing.
- Colours: ruby, black and white, gold.

**Devotional designs**
- Show the whole painting uncropped, with the names below it in the water or carpet; side by side on desktop.
- Flicker on the lamps, plus mist, petals or lotus as fits; the drawings go in the story and closing sections.

**Register** in `src/lib/types.ts`, `src/lib/themes.ts`, `src/data/demos.ts` (made-up couples only) and `src/components/Art.tsx`; then run `scripts/shoot-previews.mjs` and `scripts/thumbs.mjs`, and update the design count in `src/app/layout.tsx`.

Before launch, confirm the photos and paintings are ones the business may use.
