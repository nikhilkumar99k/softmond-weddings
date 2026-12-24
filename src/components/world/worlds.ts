import type { WorldId } from "@/lib/themes";
import type { SpriteName } from "./Sprite";

/** What sets each world apart. The openings are in Openings.tsx, the first sections in WorldHero.tsx. */
export type World = {
  /** ms from the tap until the opening is gone, and the pause (s) before the names are written */
  openMs: number;
  reveal: number;
  ambient?: "fireflies" | "gold" | "stars" | "blossom" | "rose" | "marigold" | "bougainvillea";
  /** the painted scene: its description, and the point the guest walks towards (x% y%) on phones and on wide screens */
  scene?: { art: "raj" | "ruby" | "forest" | "ivory" | "midnight" | "cherry"; alt: string; to: string; toWide: string; at: string };
  /** a piece in front of the scene that moves faster than it */
  front?: SpriteName;
  divider?: SpriteName;
  /** beside the story, above the families, and with the closing words; "window" shows the scene itself through an arch */
  story: SpriteName | "window" | "road";
  family?: SpriteName;
  closing: SpriteName | "window" | "road";
  events: { en: string; hi: string };
};

export const WORLDS: Record<WorldId, World> = {
  rajasthan: {
    openMs: 3300, reveal: 1.9, ambient: "bougainvillea",
    scene: { art: "raj", alt: "A sandstone palace at sunset, framed by maroon velvet, with caparisoned elephants at its steps", to: "63% 60%", toWide: "63% 62%", at: "62% 50%" },
    front: "raj-elephant", divider: "raj-divider", story: "raj-jharokha", family: "ivory-elephants", closing: "raj-gate",
    events: { en: "Days of the Palace", hi: "महल के उत्सव" },
  },
  ruby: {
    openMs: 4700, reveal: 3.1, ambient: "rose",
    scene: { art: "ruby", alt: "A couple embracing on a glowing round stage between burgundy curtains", to: "55% 52%", toWide: "57% 45%", at: "50% 50%" },
    divider: "ruby-divider", story: "ruby-ringbox", family: "ruby-bouquet", closing: "ruby-candles",
    events: { en: "Hour by Hour", hi: "हर शुभ घड़ी" },
  },
  temple: {
    openMs: 4300, reveal: 2.9, ambient: "marigold",
    divider: "mandir-divider", story: "mandir-kalash", family: "ram-garland", closing: "ram-temple",
    events: { en: "Auspicious Days", hi: "मंगल कार्यक्रम" },
  },
  forest: {
    openMs: 2900, reveal: 1.5, ambient: "fireflies",
    scene: { art: "forest", alt: "A lantern-lit path through a forest to a flowered mandap, with deer watching", to: "66% 50%", toWide: "66% 40%", at: "60% 50%" },
    front: "forest-vine", story: "forest-deer", family: "forest-arch", closing: "forest-mushrooms",
    events: { en: "Follow the Lanterns", hi: "दीपों की राह" },
  },
  ivory: {
    openMs: 3700, reveal: 2.2, ambient: "gold",
    scene: { art: "ivory", alt: "An ivory marble palace by a lake at dusk, with a chandelier and a white mandap", to: "50% 56%", toWide: "50% 45%", at: "50% 50%" },
    divider: "ivory-divider", story: "ivory-swans", family: "ivory-peacocks", closing: "ivory-palace",
    events: { en: "The Celebrations", hi: "शुभ समारोह" },
  },
  midnight: {
    openMs: 3900, reveal: 2.3, ambient: "stars",
    scene: { art: "midnight", alt: "A palace under a full moon, its avenue lined with golden lanterns and red roses", to: "50% 51%", toWide: "50% 55%", at: "50% 50%" },
    story: "window", closing: "raj-lantern",
    events: { en: "By the Light of the Moon", hi: "चाँदनी की रातें" },
  },
  cherry: {
    openMs: 3100, reveal: 1.5, ambient: "blossom",
    scene: { art: "cherry", alt: "A pink floral mandap by a lake under cherry trees in blossom", to: "50% 56%", toWide: "50% 55%", at: "50% 50%" },
    story: "window", closing: "window",
    events: { en: "Days in Bloom", hi: "खिलते हुए दिन" },
  },
  road: {
    openMs: 3800, reveal: 2.4,
    story: "road", closing: "road",
    events: { en: "Stops Along the Way", hi: "राह के पड़ाव" },
  },
};
