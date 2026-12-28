import type { ArtName } from "@/components/Art";
import type { ThemeId } from "./types";

/** Which artwork a theme uses — this is what makes the themes look different, not just their colours. */
export type ThemeArt = {
  /** how the couple's names are framed in the first section */
  frame:
    | { kind: "inside"; art: ArtName; ratio: string; box: [number, number, number, number]; shape: "wide" | "tall" | "square"; round?: boolean; fill?: boolean; nameCqw: number; onDark?: boolean }
    | { kind: "below"; art: ArtName; ratio: string; photo?: boolean }
    /** no artwork: large light serif names between hairlines (Minimal) */
    | { kind: "type" };
  /** names sit on cream painted into the artwork, so they use the "on art" colours in every palette */
  onArt?: boolean;
  /** hangings at the top corners of the first section (null = none) */
  hang: ArtName | null;
  /** a full-width toran / string of lights across the top of the first section */
  toran?: ArtName;
  /** pieces at the bottom corners of the first section */
  feet: [ArtName, ArtName] | null;
  /** above "The Festivities" heading (null = none) */
  garland: ArtName | null;
  /** section corner ornaments (mirrored for the right side) */
  corner: ArtName;
  /** bride & groom pictures for the family section (default: the Royal Palace pair) */
  figures?: { bride: ArtName; groom: ArtName };
  /** the small round symbols on the family cards (null = none) */
  symbols?: null;
  /** event pictures by kind of ceremony (default: the Royal Palace set) */
  eventArt?: Partial<Record<"haldi" | "rings" | "vivah", ArtName[]>>;
  /** the theme's flowers: the first marks section tops, badges and card corners; all of them fall as petals and in the flower shower (default includes marigold) */
  flowers?: ArtName[];
  /** three pieces in the footer's closing band (default: shagun thali, kalash, mithai); null = none */
  closing?: [ArtName, ArtName, ArtName] | null;
  /** the single falling petal that leads the petals and the flower shower (default: the pink rose petal) */
  petal?: ArtName;
  /** the theme's own versions of artwork that every design shares (e.g. the footer's welcome arch) */
  swap?: Partial<Record<ArtName, ArtName>>;
  /** the three story-card pictures */
  pillars?: [ArtName, ArtName, ArtName];
  /** a film or painting that the whole design is built around, with its own page */
  scene?: SceneSpec;
  /** one of the eight worlds: its own opening, scene and page (src/components/world) */
  world?: WorldId;
  /** how each part is presented — this is what makes the themes feel different, not only look different */
  layout: {
    /** palace doors · velvet curtains that part · glitter, then satin curtains on a spotlight · velvet over a film or painting · an invitation card that lifts away · an envelope sealed with wax */
    opening: "gate" | "curtain" | "spotlight" | "scene" | "world" | "card" | "minimal";
    /** the page itself: the classic sections (default) or the modern full-screen "stage" chapters (Crimson Stage) */
    page?: "classic" | "stage";
    countdown: "arches" | "circles" | "panels" | "minimal";
    events: "cards" | "timeline" | "tiles" | "list";
    family: "figures" | "medallions" | "names";
    /** overall finish: card shapes, textures, ornaments (see globals.css [data-skin]) */
    skin: "royal" | "festive" | "temple" | "minimal" | "regal" | "garden" | "crimson" | "kasavu" | "mughal" | "midnight" | "postcard" | "velvet" | "stage" | "scene";
  };
};

export type WorldId = "rajasthan" | "ruby" | "temple" | "forest" | "ivory" | "midnight" | "cherry" | "road";

/** The designs built around one film or painting (src/components/scene) */
export type SceneSpec = {
  /** dye of the opening's velvet: public/scene/velvet-<name>.webp */
  curtain: "ruby" | "blue" | "rose" | "maroon" | "sindoor";
} & (
  | { kind: "film" }
  | {
      kind: "painting";
      art: "shiv" | "krishna" | "mandir" | "ram";
      alt: string;
      /** how much of the painting's foot (in % of its height) the names may rise over on a phone */
      rise: number;
      /** flames that flicker: x %, y %, size in % of the width */
      lamps: [number, number, number][];
      mist?: boolean;
      /** the words on the curtain, instead of the usual blessing (not shown when the couple wants no blessing) */
      mantra?: string;
    }
);

/** "R G B" channels, so Tailwind can add opacity (bg-maroon/40). */
export type Palette = {
  primaryLight: string;
  primary: string;
  primaryDeep: string;
  accentLight: string;
  accent: string;
  accentDeep: string;
  ivory: string;
  ivoryDeep: string;
  champagne: string;
  sand: string;
  paper: string;
  wash: string;
  ink: string;
  inkSoft: string;
  /** text and fill where words sit on cream painted into the artwork (name frames) */
  onArt: string;
  onArtFill: string;
};

/** One colour option of a theme. */
export type ThemeColor = { id: string; name: string; dark: boolean; palette: Palette };

export type Theme = {
  id: ThemeId;
  name: string;
  tagline: string;
  tier: "Signature" | "Premium";
  /** gallery filters */
  tags: string[];
  /** true until the theme's own artwork is added (shows a small "preview" badge on the demo) */
  placeholder: boolean;
  art: ThemeArt;
  /** 2–4 colour options; the first is the default */
  colors: ThemeColor[];
};

/** marigold, rose, jasmine — the default flowers */
export const DEFAULT_FLOWERS: ArtName[] = ["single_marigold_flower_drop_asset", "single_pink_rose_drop_asset", "single_mogra_jasmine_drop_asset", "single_ivory_rose_bud_drop_asset"];
/** no marigold (gende ke phool) — roses and jasmine only, for Nikah and Christian designs */
export const ROSE_FLOWERS: ArtName[] = ["single_pink_rose_drop_asset", "single_mogra_jasmine_drop_asset", "single_ivory_rose_bud_drop_asset"];
/**
 * The song that plays when the doors open. Nikah, Christian and Modern designs keep the soft generated tanpura;
 * the Punjabi and festive ones get "Kudmayi"; the rest get "Aaj Sajeya".
 */
export const WEDDING_SONG = "/audio/wedding-song.m4a";
export const KUDMAYI = "/audio/kudmayi.m4a";
const KUDMAYI_THEMES = ["varmala", "kaleera", "phulkari", "haldi-marigold"];
export const songFor = (t: Theme) =>
  t.tags.some((g) => g === "Muslim" || g === "Nikah" || g === "Christian") || (t.tags.includes("Modern") && !t.tags.includes("Hindu")) ? undefined : KUDMAYI_THEMES.includes(t.id) ? KUDMAYI : WEDDING_SONG;

export const themes: Theme[] = [
  {
    id: "royal-palace",
    name: "Royal Palace",
    tagline: "Palace doors that open to your names — gold, maroon and roses.",
    tier: "Signature",
    tags: ["Hindu", "Royal"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "hero_crest_plaque", ratio: "1200/692", box: [31.34, 22.84, 37.23, 45.67], shape: "wide", round: true, nameCqw: 20.4 }, hang: "bridal_kaleere_hangings", feet: ["pink_gold_lotus", "rose_floral_bouquet"], garland: "floral_garland_swag", corner: "corner_floral_gold_frame", onArt: true, layout: { opening: "gate", countdown: "arches", events: "cards", family: "figures", skin: "royal" } },
    colors: [
      { id: "classic", name: "Classic Ivory", dark: false, palette: { primaryLight: "155 45 60", primary: "122 31 43", primaryDeep: "86 20 32", accentLight: "217 190 136", accent: "184 146 90", accentDeep: "140 106 50", ivory: "251 243 226", ivoryDeep: "238 219 180", champagne: "238 217 174", sand: "230 213 181", paper: "245 233 208", wash: "236 204 140", ink: "59 42 32", inkSoft: "107 86 70", onArt: "122 31 43", onArtFill: "251 243 226" } },
      { id: "maroon-night", name: "Maroon Night", dark: true, palette: { primaryLight: "240 212 154", primary: "227 192 122", primaryDeep: "201 163 92", accentLight: "233 207 149", accent: "201 163 92", accentDeep: "168 131 63", ivory: "58 15 24", ivoryDeep: "74 21 32", champagne: "85 26 38", sand: "74 21 32", paper: "42 9 16", wash: "122 31 43", ink: "245 230 204", inkSoft: "216 194 160", onArt: "122 31 43", onArtFill: "251 243 226" } },
      { id: "saffron-gold", name: "Saffron Gold", dark: false, palette: { primaryLight: "181 80 28", primary: "154 59 12", primaryDeep: "110 40 6", accentLight: "232 199 122", accent: "201 150 46", accentDeep: "143 101 18", ivory: "255 248 230", ivoryDeep: "247 227 176", champagne: "245 220 160", sand: "238 217 176", paper: "251 235 196", wash: "242 199 106", ink: "74 42 16", inkSoft: "122 86 52", onArt: "154 59 12", onArtFill: "255 248 230" } },
      { id: "emerald-night", name: "Emerald Night", dark: true, palette: { primaryLight: "235 208 143", primary: "221 190 119", primaryDeep: "191 156 85", accentLight: "230 204 142", accent: "196 160 90", accentDeep: "158 124 58", ivory: "15 46 36", ivoryDeep: "21 57 45", champagne: "27 69 54", sand: "21 57 45", paper: "10 34 26", wash: "31 92 69", ink: "239 230 207", inkSoft: "201 188 156", onArt: "30 86 49", onArtFill: "251 243 226" } },
    ],
  },
  {
    id: "crimson-stage",
    name: "Crimson Stage",
    tagline: "Modern and cinematic — red glitter, satin curtains and your names in the spotlight.",
    tier: "Signature",
    tags: ["Hindu", "Modern", "Dark"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_red_rose_gold_frame", flowers: ["single_red_rose_drop", "single_red_rose_bud"], petal: "red_rose_petal", closing: null, layout: { opening: "spotlight", page: "stage", countdown: "minimal", events: "list", family: "names", skin: "stage" } },
    colors: [
      { id: "rich-red", name: "Rich Red", dark: true, palette: { primaryLight: "255 248 245", primary: "255 241 236", primaryDeep: "240 214 208", accentLight: "255 225 218", accent: "240 190 182", accentDeep: "214 150 142", ivory: "110 13 13", ivoryDeep: "88 10 10", champagne: "96 12 12", sand: "80 10 10", paper: "43 4 4", wash: "110 13 13", ink: "255 241 236", inkSoft: "226 184 178", onArt: "110 13 13", onArtFill: "255 241 236" } },
      { id: "midnight-red", name: "Midnight Red", dark: true, palette: { primaryLight: "255 248 245", primary: "255 241 236", primaryDeep: "240 214 208", accentLight: "255 225 218", accent: "232 178 170", accentDeep: "204 138 130", ivory: "78 7 9", ivoryDeep: "62 5 7", champagne: "70 6 8", sand: "58 5 6", paper: "22 2 3", wash: "82 8 10", ink: "255 241 236", inkSoft: "218 172 168", onArt: "82 8 10", onArtFill: "255 241 236" } },
      { id: "scarlet", name: "Scarlet", dark: true, palette: { primaryLight: "255 248 245", primary: "255 243 238", primaryDeep: "244 218 212", accentLight: "255 228 222", accent: "246 196 188", accentDeep: "220 158 150", ivory: "150 18 20", ivoryDeep: "124 14 16", champagne: "136 16 18", sand: "112 12 14", paper: "64 6 6", wash: "156 20 22", ink: "255 243 238", inkSoft: "240 198 192", onArt: "140 16 18", onArtFill: "255 243 238" } },
    ],
  },
  {
    id: "radha-krishna",
    name: "Radha–Krishna",
    tagline: "A flute at dawn by the Yamuna, lotuses on still water and your names rising from it.",
    tier: "Signature",
    tags: ["Hindu", "Devotional"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_pink_rose_drop_asset", "single_mogra_jasmine_drop_asset"], scene: { kind: "painting", curtain: "rose", art: "krishna", alt: "Radha and Krishna by a lake at dawn, seen from behind, Krishna playing the flute", rise: 15, lamps: [[9.8, 80.4, 13], [22.5, 88, 9], [93, 83.4, 10]], mantra: "॥ राधे राधे ॥" }, layout: { opening: "scene", countdown: "minimal", events: "list", family: "names", skin: "scene" } },
    colors: [
      { id: "vrindavan-dawn", name: "Vrindavan Dawn", dark: false, palette: { primaryLight: "170 78 122", primary: "134 48 92", primaryDeep: "98 30 66", accentLight: "232 206 160", accent: "190 148 92", accentDeep: "132 94 40", ivory: "255 250 250", ivoryDeep: "246 228 234", champagne: "248 232 234", sand: "240 214 222", paper: "250 238 242", wash: "240 200 216", ink: "66 38 56", inkSoft: "114 82 100", onArt: "134 48 92", onArtFill: "255 250 250" } },
      { id: "yamuna-night", name: "Yamuna Night", dark: true, palette: { primaryLight: "250 214 226", primary: "242 194 210", primaryDeep: "222 160 182", accentLight: "238 214 164", accent: "178 148 98", accentDeep: "222 188 130", ivory: "32 32 66", ivoryDeep: "42 42 82", champagne: "52 50 94", sand: "46 46 86", paper: "22 22 48", wash: "96 70 130", ink: "244 236 244", inkSoft: "196 186 210", onArt: "92 36 78", onArtFill: "255 248 250" } },
      { id: "mor-pankh", name: "Peacock", dark: true, palette: { primaryLight: "240 220 166", primary: "230 204 140", primaryDeep: "204 172 104", accentLight: "238 218 170", accent: "166 142 86", accentDeep: "216 186 120", ivory: "10 52 58", ivoryDeep: "14 64 70", champagne: "18 76 82", sand: "16 68 74", paper: "6 38 44", wash: "24 104 108", ink: "236 244 238", inkSoft: "176 204 200", onArt: "10 60 66", onArtFill: "250 252 246" } },
    ],
  },
  {
    id: "first-dance",
    name: "First Dance",
    tagline: "Sweep away the glitter, part the velvet, and find a couple dancing in the light.",
    tier: "Signature",
    tags: ["Hindu", "Christian", "Modern", "Dark"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, scene: { kind: "film", curtain: "ruby" }, layout: { opening: "scene", countdown: "minimal", events: "list", family: "names", skin: "scene" } },
    colors: [
      { id: "ruby", name: "Ruby", dark: true, palette: { primaryLight: "255 226 220", primary: "250 212 204", primaryDeep: "236 180 172", accentLight: "240 206 150", accent: "176 122 84", accentDeep: "222 170 128", ivory: "28 8 12", ivoryDeep: "40 12 17", champagne: "50 16 22", sand: "44 14 19", paper: "9 3 5", wash: "92 14 28", ink: "250 238 232", inkSoft: "206 178 172", onArt: "110 14 28", onArtFill: "255 244 238" } },
      { id: "noir", name: "Black & White", dark: true, palette: { primaryLight: "255 255 255", primary: "246 246 244", primaryDeep: "214 214 212", accentLight: "222 222 220", accent: "132 132 130", accentDeep: "190 190 187", ivory: "24 24 24", ivoryDeep: "34 34 34", champagne: "46 46 46", sand: "40 40 40", paper: "7 7 7", wash: "70 70 70", ink: "246 246 244", inkSoft: "186 186 183", onArt: "24 24 24", onArtFill: "250 250 248" } },
      { id: "champagne", name: "Champagne", dark: true, palette: { primaryLight: "252 236 200", primary: "242 218 166", primaryDeep: "220 188 126", accentLight: "246 226 184", accent: "166 134 82", accentDeep: "214 180 118", ivory: "27 20 11", ivoryDeep: "38 29 16", champagne: "50 38 22", sand: "44 33 18", paper: "9 6 3", wash: "96 70 30", ink: "250 241 224", inkSoft: "204 186 154", onArt: "70 48 16", onArtFill: "255 248 232" } },
    ],
  },
  {
    id: "royal-rajasthan",
    name: "Royal Rajasthan",
    tagline: "Elephants at the gate, a sandstone palace at sunset, and you walk right in.",
    tier: "Signature",
    tags: ["Hindu", "Royal", "North Indian"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_red_rose_drop", "single_pink_rose_drop_asset"], petal: "red_rose_petal", world: "rajasthan", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "maroon-sandstone", name: "Maroon & Sandstone", dark: false, palette: { primaryLight: "158 44 62", primary: "122 20 38", primaryDeep: "86 10 24", accentLight: "232 200 136", accent: "186 138 72", accentDeep: "134 94 38", ivory: "255 246 232", ivoryDeep: "246 226 198", champagne: "248 228 202", sand: "236 208 174", paper: "252 236 214", wash: "236 194 148", ink: "66 32 24", inkSoft: "114 76 58", onArt: "122 20 38", onArtFill: "255 246 232" } },
      { id: "maroon-night", name: "Maroon Night", dark: true, palette: { primaryLight: "252 224 172", primary: "242 208 146", primaryDeep: "214 170 98", accentLight: "242 214 156", accent: "180 134 74", accentDeep: "226 180 104", ivory: "76 12 26", ivoryDeep: "92 20 34", champagne: "104 28 42", sand: "96 24 38", paper: "52 6 17", wash: "140 40 50", ink: "252 238 218", inkSoft: "226 194 170", onArt: "110 16 32", onArtFill: "255 246 232" } },
    ],
  },
  {
    id: "enchanted-forest",
    name: "Enchanted Forest",
    tagline: "Carry a light into the trees until every lantern glows for the two of you.",
    tier: "Signature",
    tags: ["Hindu", "Christian", "Garden"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_mogra_jasmine_drop_asset", "single_ivory_rose_bud_drop_asset"], petal: "single_mogra_jasmine_drop_asset", world: "forest", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "forest-night", name: "Forest & Warm Gold", dark: true, palette: { primaryLight: "250 236 184", primary: "240 216 146", primaryDeep: "212 180 100", accentLight: "240 218 156", accent: "160 140 82", accentDeep: "216 184 108", ivory: "22 44 30", ivoryDeep: "32 58 40", champagne: "40 68 48", sand: "36 62 44", paper: "11 27 18", wash: "66 104 66", ink: "242 244 226", inkSoft: "190 204 176", onArt: "24 56 36", onArtFill: "250 250 238" } },
      { id: "moss-morning", name: "Moss Morning", dark: false, palette: { primaryLight: "70 108 58", primary: "44 78 40", primaryDeep: "26 52 24", accentLight: "226 208 150", accent: "174 146 76", accentDeep: "116 92 34", ivory: "250 252 242", ivoryDeep: "228 236 212", champagne: "230 238 214", sand: "214 226 196", paper: "241 246 230", wash: "206 222 180", ink: "32 48 30", inkSoft: "84 100 76", onArt: "44 78 40", onArtFill: "250 252 242" } },
    ],
  },
  {
    id: "varmala",
    name: "Varmala",
    tagline: "A classic North Indian wedding — crimson, gold and the varmala moment.",
    tier: "Premium",
    tags: ["Hindu", "North Indian"],
    placeholder: false,
    art: { frame: { kind: "below", art: "dulha_dulhan_varmala", ratio: "776/938" }, hang: "hanging_floral_latkan_strands", feet: ["twin_kalash_stacked_brass_pots", "twin_kalash_stacked_brass_pots"], garland: "floral_garland_swag", corner: "corner_floral_gold_frame", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, eventArt: { haldi: ["haldi_couple_umbrella"], rings: ["sangeet_couple_dholak_dancers"], vivah: ["dulha_dulhan_varmala", "havan_kund_sacred_fire"] }, layout: { opening: "card", countdown: "panels", events: "cards", family: "figures", skin: "crimson" } },
    colors: [
      { id: "crimson", name: "Crimson", dark: false, palette: { primaryLight: "184 42 60", primary: "158 27 46", primaryDeep: "110 15 30", accentLight: "232 200 120", accent: "201 154 58", accentDeep: "154 112 32", ivory: "255 248 236", ivoryDeep: "249 230 196", champagne: "246 221 176", sand: "238 219 184", paper: "252 239 216", wash: "242 196 122", ink: "62 26 20", inkSoft: "112 72 58", onArt: "158 27 46", onArtFill: "255 248 236" } },
      { id: "rani", name: "Rani & Gold", dark: false, palette: { primaryLight: "194 59 106", primary: "163 40 87", primaryDeep: "117 24 60", accentLight: "236 203 130", accent: "204 158 72", accentDeep: "156 114 40", ivory: "255 248 240", ivoryDeep: "248 228 214", champagne: "244 220 203", sand: "236 217 204", paper: "251 239 228", wash: "238 201 168", ink: "62 28 38", inkSoft: "116 76 86", onArt: "163 40 87", onArtFill: "255 248 240" } },
      { id: "crimson-night", name: "Crimson Night", dark: true, palette: { primaryLight: "242 213 154", primary: "232 196 126", primaryDeep: "203 164 92", accentLight: "236 207 150", accent: "205 167 92", accentDeep: "168 132 62", ivory: "60 12 22", ivoryDeep: "74 18 32", champagne: "88 24 38", sand: "74 18 32", paper: "43 7 16", wash: "138 30 46", ink: "247 231 206", inkSoft: "218 194 162", onArt: "158 27 46", onArtFill: "255 248 236" } },
    ],
  },
  {
    id: "rose-velvet",
    name: "Rose Velvet",
    tagline: "Red velvet curtains part on a world of deep red roses, gold and sparkle.",
    tier: "Signature",
    tags: ["Hindu", "Royal", "Dark"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "red_rose_crest_plaque", ratio: "1200/692", box: [31.34, 22.84, 37.23, 45.67], shape: "wide", round: true, nameCqw: 20.4 }, onArt: true, hang: "red_rose_hanging_strands", feet: ["red_rose_bouquet", "red_rose_bouquet"], garland: "red_rose_garland_swag", corner: "corner_red_rose_gold_frame", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, flowers: ["single_red_rose_drop", "single_red_rose_bud"], petal: "red_rose_petal", swap: { single_pink_rose_drop_asset: "single_red_rose_drop", gold_mandala_monogram_crest: "red_rose_mandala_crest", corner_vine_hanging_lantern: "red_rose_vine_lantern_corner", hero_welcome_arch_gate: "red_curtain_welcome_arch", floral_gate_pillar_column: "red_rose_pillar_column", floral_ribbon_scroll_banner: "red_rose_ribbon_banner", peacock_feathers: "red_rose_bouquet", corner_gold_filigree_bracket: "corner_red_rose_gold_frame" }, closing: ["red_rose_bouquet", "wedding_rings_red_roses", "red_rose_bouquet"], eventArt: { haldi: ["red_rose_bouquet"], rings: ["wedding_rings_red_roses"], vivah: ["dulha_dulhan_varmala", "havan_kund_sacred_fire"] }, pillars: ["single_red_rose_drop", "wedding_rings_red_roses", "red_rose_bouquet"], layout: { opening: "curtain", countdown: "circles", events: "cards", family: "figures", skin: "velvet" } },
    colors: [
      { id: "oxblood", name: "Oxblood Velvet", dark: true, palette: { primaryLight: "252 218 222", primary: "246 196 203", primaryDeep: "226 160 172", accentLight: "238 210 156", accent: "214 176 110", accentDeep: "178 140 78", ivory: "60 8 18", ivoryDeep: "74 12 24", champagne: "88 16 30", sand: "74 12 24", paper: "36 4 10", wash: "130 16 36", ink: "252 236 234", inkSoft: "228 192 194", onArt: "120 12 30", onArtFill: "253 242 240" } },
      { id: "crimson", name: "Crimson Rose", dark: true, palette: { primaryLight: "255 224 226", primary: "255 204 208", primaryDeep: "236 168 176", accentLight: "242 214 160", accent: "220 182 116", accentDeep: "184 146 84", ivory: "92 10 24", ivoryDeep: "108 14 30", champagne: "122 18 36", sand: "108 14 30", paper: "62 4 14", wash: "176 24 46", ink: "255 240 238", inkSoft: "240 200 202", onArt: "128 12 32", onArtFill: "253 242 240" } },
      { id: "rose-ivory", name: "Rose Ivory", dark: false, palette: { primaryLight: "158 24 46", primary: "124 10 30", primaryDeep: "86 4 18", accentLight: "226 196 140", accent: "190 150 86", accentDeep: "146 108 50", ivory: "255 248 247", ivoryDeep: "248 226 226", champagne: "246 218 218", sand: "240 214 214", paper: "252 238 237", wash: "240 180 188", ink: "62 8 18", inkSoft: "120 62 70", onArt: "124 10 30", onArtFill: "255 248 247" } },
    ],
  },
  {
    id: "ram-sita",
    name: "Ram–Sita",
    tagline: "Saffron evening over Ayodhya, lamps on the Saryu and a promise kept for life.",
    tier: "Signature",
    tags: ["Hindu", "Devotional"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_pink_rose_drop_asset", "single_marigold_flower_drop_asset", "single_mogra_jasmine_drop_asset"], scene: { kind: "painting", curtain: "sindoor", art: "ram", alt: "Ram and Sita seated together before the palaces of Ayodhya at sunset", rise: 17, lamps: [[4, 72.7, 10], [16.3, 79.7, 12], [81.7, 78.8, 13], [98, 72.4, 10], [17.3, 71.8, 6], [64.7, 72, 5]], mantra: "॥ सिया राम ॥" }, layout: { opening: "scene", countdown: "minimal", events: "list", family: "names", skin: "scene" } },
    colors: [
      { id: "ayodhya-saffron", name: "Ayodhya Saffron", dark: false, palette: { primaryLight: "178 72 34", primary: "148 44 18", primaryDeep: "108 28 10", accentLight: "240 208 148", accent: "202 146 74", accentDeep: "140 86 22", ivory: "255 249 238", ivoryDeep: "250 230 202", champagne: "250 232 206", sand: "242 214 180", paper: "253 241 224", wash: "250 206 150", ink: "70 36 20", inkSoft: "118 80 56", onArt: "148 44 18", onArtFill: "255 249 238" } },
      { id: "sindoor", name: "Sindoor", dark: true, palette: { primaryLight: "252 222 164", primary: "244 206 136", primaryDeep: "220 172 96", accentLight: "246 220 166", accent: "186 142 80", accentDeep: "230 188 116", ivory: "82 16 14", ivoryDeep: "98 22 18", champagne: "112 28 22", sand: "104 24 20", paper: "60 9 9", wash: "150 40 26", ink: "252 238 220", inkSoft: "228 188 164", onArt: "120 22 16", onArtFill: "255 248 234" } },
      { id: "saryu-evening", name: "Saryu Evening", dark: true, palette: { primaryLight: "250 212 180", primary: "242 192 154", primaryDeep: "218 160 118", accentLight: "240 210 164", accent: "172 132 96", accentDeep: "220 178 134", ivory: "56 34 46", ivoryDeep: "68 42 55", champagne: "80 50 64", sand: "74 46 60", paper: "40 23 33", wash: "140 74 74", ink: "248 234 226", inkSoft: "212 186 184", onArt: "100 34 40", onArtFill: "255 247 238" } },
    ],
  },
  {
    id: "shiv-parvati",
    name: "Shiv–Parvati",
    tagline: "Kailash under snow, mist, jasmine and bells, and two names beside still water.",
    tier: "Signature",
    tags: ["Hindu", "Devotional"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_mogra_jasmine_drop_asset", "single_ivory_rose_bud_drop_asset"], petal: "single_mogra_jasmine_drop_asset", scene: { kind: "painting", curtain: "blue", art: "shiv", alt: "Shiv and Parvati with Nandi before Mount Kailash", rise: 11, lamps: [[4.9, 83.7, 11], [76.8, 85, 9], [94.5, 88, 15], [58, 84.6, 5], [90, 42, 7]], mist: true, mantra: "॥ ॐ नमः शिवाय ॥" }, layout: { opening: "scene", countdown: "minimal", events: "list", family: "names", skin: "scene" } },
    colors: [
      { id: "kailash-night", name: "Kailash Night", dark: true, palette: { primaryLight: "250 234 196", primary: "238 214 160", primaryDeep: "212 182 118", accentLight: "240 220 172", accent: "160 138 94", accentDeep: "214 186 128", ivory: "22 36 60", ivoryDeep: "30 46 74", champagne: "38 56 88", sand: "34 52 80", paper: "14 25 44", wash: "60 92 140", ink: "238 242 248", inkSoft: "180 194 214", onArt: "24 46 84", onArtFill: "248 250 254" } },
      { id: "himalaya", name: "Himalaya", dark: false, palette: { primaryLight: "66 98 146", primary: "34 64 110", primaryDeep: "20 42 78", accentLight: "222 206 170", accent: "168 144 100", accentDeep: "112 90 48", ivory: "252 253 255", ivoryDeep: "230 237 246", champagne: "228 236 246", sand: "214 225 239", paper: "241 245 250", wash: "208 224 242", ink: "26 38 58", inkSoft: "82 98 122", onArt: "34 64 110", onArtFill: "252 253 255" } },
      { id: "rudraksha", name: "Rudraksha", dark: true, palette: { primaryLight: "248 220 176", primary: "236 200 148", primaryDeep: "210 168 110", accentLight: "240 214 170", accent: "166 128 88", accentDeep: "216 176 122", ivory: "50 32 24", ivoryDeep: "62 41 31", champagne: "76 51 39", sand: "70 46 35", paper: "34 21 15", wash: "120 78 50", ink: "248 238 226", inkSoft: "208 186 168", onArt: "84 44 24", onArtFill: "255 248 238" } },
    ],
  },
  {
    id: "cherry-blossom",
    name: "Cherry Blossom",
    tagline: "A drift of petals, one breath of wind, and spring by the lake.",
    tier: "Signature",
    tags: ["Hindu", "Christian", "Garden"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_pink_rose_drop_asset", "single_mogra_jasmine_drop_asset"], petal: "single_falling_rose_petal", world: "cherry", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "blush", name: "Blush & Sage", dark: false, palette: { primaryLight: "176 66 108", primary: "142 40 80", primaryDeep: "100 22 54", accentLight: "222 212 170", accent: "150 164 122", accentDeep: "92 108 66", ivory: "255 252 251", ivoryDeep: "250 232 236", champagne: "252 234 238", sand: "242 220 226", paper: "254 243 244", wash: "246 206 218", ink: "70 36 50", inkSoft: "118 82 94", onArt: "142 40 80", onArtFill: "255 252 251" } },
      { id: "sage", name: "Sage & Ivory", dark: false, palette: { primaryLight: "84 112 74", primary: "54 82 48", primaryDeep: "34 56 30", accentLight: "240 206 214", accent: "196 136 152", accentDeep: "142 74 94", ivory: "254 254 248", ivoryDeep: "234 240 226", champagne: "236 242 228", sand: "222 230 212", paper: "246 249 240", wash: "214 226 202", ink: "44 54 40", inkSoft: "92 104 84", onArt: "54 82 48", onArtFill: "254 254 248" } },
    ],
  },
  {
    id: "ruby-hour",
    name: "The Ruby Hour",
    tagline: "The clock runs to your hour, the velvet parts, and there you are.",
    tier: "Signature",
    tags: ["Hindu", "Modern", "Dark"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_red_rose_drop", "single_pink_rose_drop_asset"], petal: "red_rose_petal", world: "ruby", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "ruby", name: "Ruby & Rose Gold", dark: true, palette: { primaryLight: "255 224 212", primary: "246 204 188", primaryDeep: "222 164 144", accentLight: "246 208 190", accent: "176 112 94", accentDeep: "224 160 140", ivory: "62 8 22", ivoryDeep: "78 14 30", champagne: "90 20 38", sand: "82 16 32", paper: "36 3 12", wash: "132 24 48", ink: "254 238 232", inkSoft: "224 188 180", onArt: "120 14 36", onArtFill: "255 244 240" } },
      { id: "rose-gold", name: "Rose Gold", dark: false, palette: { primaryLight: "160 32 60", primary: "128 14 40", primaryDeep: "90 6 26", accentLight: "240 204 188", accent: "188 124 104", accentDeep: "142 82 64", ivory: "255 248 245", ivoryDeep: "248 228 222", champagne: "250 230 224", sand: "240 212 204", paper: "253 240 235", wash: "240 200 190", ink: "68 24 32", inkSoft: "122 78 80", onArt: "128 14 40", onArtFill: "255 248 245" } },
    ],
  },
  {
    id: "kaleera",
    name: "Kaleera",
    tagline: "A Punjabi wedding — golden kaleere, the doli and a dhol-filled sangeet.",
    tier: "Premium",
    tags: ["Punjabi", "Sikh"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "floral_gold_wedding_arch", ratio: "813/944", box: [24, 36, 52, 40], shape: "tall", nameCqw: 18 }, hang: "bridal_kaleere_hangings", feet: ["bridal_doli_palanquin", "dholak_haldi_bowls"], garland: "floral_garland_swag", corner: "corner_floral_gold_frame", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, eventArt: { haldi: ["dholak_haldi_bowls"], rings: ["sangeet_couple_dholak_dancers"], vivah: ["bridal_doli_palanquin"] }, pillars: ["bridal_kaleere_hangings", "sangeet_couple_dholak_dancers", "bridal_doli_palanquin"], layout: { opening: "card", countdown: "arches", events: "tiles", family: "medallions", skin: "crimson" } },
    colors: [
      { id: "rani-pink", name: "Rani Pink", dark: false, palette: { primaryLight: "190 75 121", primary: "176 36 92", primaryDeep: "123 25 64", accentLight: "226 188 121", accent: "214 160 64", accentDeep: "160 120 48", ivory: "255 246 244", ivoryDeep: "248 231 212", champagne: "244 222 194", sand: "246 227 204", paper: "251 238 228", wash: "234 203 154", ink: "67 14 35", inkSoft: "116 70 88", onArt: "176 36 92", onArtFill: "255 246 244" } },
      { id: "sarson", name: "Sarson Yellow", dark: false, palette: { primaryLight: "149 107 51", primary: "126 74 6", primaryDeep: "88 52 4", accentLight: "228 192 111", accent: "217 165 49", accentDeep: "163 124 37", ivory: "255 250 230", ivoryDeep: "248 235 197", champagne: "244 226 179", sand: "247 231 190", paper: "252 242 214", wash: "236 208 140", ink: "48 28 2", inkSoft: "99 82 60", onArt: "126 74 6", onArtFill: "255 250 230" } },
      { id: "kaleera-night", name: "Kaleera Night", dark: true, palette: { primaryLight: "239 208 139", primary: "235 196 110", primaryDeep: "202 169 95", accentLight: "237 203 127", accent: "216 180 101", accentDeep: "176 147 82", ivory: "55 25 38", ivoryDeep: "63 34 47", champagne: "72 44 56", sand: "63 34 47", paper: "42 10 24", wash: "100 66 50", ink: "245 233 212", inkSoft: "214 196 168", onArt: "176 36 92", onArtFill: "251 243 226" } },
    ],
  },
  {
    id: "shab-e-noor",
    name: "Shab-e-Noor",
    tagline: "A night of light — a gilded crest, glowing lanterns and deep plum.",
    tier: "Premium",
    tags: ["Nikah", "Muslim", "Dark"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "oval_bow_crest_frame_dark_gold_blank", ratio: "759/1000", box: [20, 30, 60, 46], shape: "tall", nameCqw: 16, onDark: true }, hang: "mughal_fanoos_crescent_cream", feet: null, garland: "white_floral_olive_foliage_divider_dark", corner: "corner_ornament_mughal_burgundy_gold", figures: { bride: "bride_muslim_nikah_gharara_veil", groom: "groom_muslim_nikah_black_velvet_achkan" }, symbols: null, flowers: ROSE_FLOWERS, closing: ["nikah_attar_dates_dry_fruit_tray", "mughal_fanoos_crescent_cream", "nikah_arsi_mushaf_signing_tray"], eventArt: { haldi: ["mehendi_bride_friends"], rings: ["nikah_candlelit_mughal_stage"], vivah: ["nikah_dulha_dulhan"] }, pillars: ["mughal_fanoos_crescent_cream", "nikah_attar_dates_dry_fruit_tray", "nikah_arsi_mushaf_signing_tray"], layout: { opening: "card", countdown: "arches", events: "timeline", family: "names", skin: "midnight" } },
    colors: [
      { id: "plum-night", name: "Plum Night", dark: true, palette: { primaryLight: "232 206 150", primary: "226 194 124", primaryDeep: "194 167 107", accentLight: "229 201 140", accent: "208 178 114", accentDeep: "170 146 93", ivory: "44 28 40", ivoryDeep: "52 38 49", champagne: "62 48 58", sand: "52 38 49", paper: "30 14 26", wash: "89 68 55", ink: "245 233 212", inkSoft: "214 196 168", onArt: "90 31 60", onArtFill: "251 243 226" } },
      { id: "emerald-noor", name: "Emerald Noor", dark: true, palette: { primaryLight: "228 204 149", primary: "221 191 122", primaryDeep: "190 164 105", accentLight: "225 199 138", accent: "203 176 112", accentDeep: "166 143 92", ivory: "27 46 42", ivoryDeep: "36 55 51", champagne: "46 64 60", sand: "36 55 51", paper: "12 33 28", wash: "75 80 56", ink: "245 233 212", inkSoft: "214 196 168", onArt: "31 94 74", onArtFill: "251 243 226" } },
      { id: "ivory-noor", name: "Ivory Noor", dark: false, palette: { primaryLight: "120 71 95", primary: "90 31 60", primaryDeep: "63 22 42", accentLight: "210 181 132", accent: "191 149 80", accentDeep: "143 112 60", ivory: "252 246 236", ivoryDeep: "241 229 208", champagne: "235 219 192", sand: "239 225 202", paper: "247 237 222", wash: "222 198 158", ink: "34 12 23", inkSoft: "87 68 77", onArt: "90 31 60", onArtFill: "252 246 236" } },
    ],
  },
  {
    id: "heirloom",
    name: "Heirloom",
    tagline: "A gilded baroque frame and old-world elegance, like a family portrait.",
    tier: "Premium",
    tags: ["Royal", "Modern"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "red_gold_baroque_photo_frame_blank", ratio: "727/990", box: [21, 18, 58, 64], shape: "tall", nameCqw: 18, onDark: true }, hang: null, feet: null, garland: null, corner: "corner_gold_filigree_bracket", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, eventArt: { haldi: ["mehendi_bride_friends"], rings: ["reception_floral_arch_tufted_sofa"], vivah: ["dulha_dulhan_varmala"] }, pillars: ["ivory_gold_baroque_frame_hands", "burgundy_baroque_frame_hands", "couple_holding_hands_editorial_portrait"], layout: { opening: "card", countdown: "panels", events: "list", family: "medallions", skin: "regal" } },
    colors: [
      { id: "ivory-gold", name: "Ivory & Gold", dark: false, palette: { primaryLight: "122 34 50", primary: "94 22 38", primaryDeep: "66 14 26", accentLight: "226 198 136", accent: "194 158 82", accentDeep: "146 114 44", ivory: "255 252 245", ivoryDeep: "243 234 218", champagne: "240 228 204", sand: "230 220 203", paper: "248 243 234", wash: "228 207 162", ink: "46 34 32", inkSoft: "100 84 78", onArt: "94 22 38", onArtFill: "255 252 245" } },
      { id: "burgundy", name: "Burgundy", dark: true, palette: { primaryLight: "240 214 160", primary: "226 194 130", primaryDeep: "198 162 94", accentLight: "232 206 152", accent: "201 166 96", accentDeep: "164 132 62", ivory: "51 16 26", ivoryDeep: "64 22 34", champagne: "76 27 42", sand: "64 22 34", paper: "36 10 18", wash: "106 32 50", ink: "244 230 214", inkSoft: "214 194 170", onArt: "94 22 38", onArtFill: "255 252 245" } },
      { id: "noir", name: "Noir", dark: true, palette: { primaryLight: "238 220 176", primary: "226 202 146", primaryDeep: "198 172 112", accentLight: "230 210 164", accent: "200 174 116", accentDeep: "160 136 80", ivory: "30 26 24", ivoryDeep: "40 35 31", champagne: "48 42 37", sand: "40 35 31", paper: "20 18 16", wash: "62 54 48", ink: "238 232 222", inkSoft: "190 180 166", onArt: "58 46 40", onArtFill: "255 252 245" } },
    ],
  },
  {
    id: "south-temple",
    name: "Kalyanam",
    tagline: "A South Indian temple wedding — banana leaves, nadaswaram and kanchipuram silk.",
    tier: "Premium",
    tags: ["South Indian", "Hindu"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "south_indian_temple_banana_leaf_arch", ratio: "867/987", box: [27, 36, 46, 40], shape: "tall", nameCqw: 19 }, hang: null, feet: ["brass_nilavilakku_standing_lamp", "brass_nilavilakku_standing_lamp"], garland: "nadaswaram_thavil_instruments", corner: "corner_ornament_south_indian_temple_mogra", figures: { bride: "bride_south_indian_kanchipuram_saree", groom: "groom_south_indian_silk_veshti_angavastram" }, eventArt: { haldi: ["kolam_marigold_rangoli"], rings: ["nadaswaram_thavil_instruments"], vivah: ["south_indian_bride_groom_kanchipuram", "muhurtham_thaali_turmeric_tray"] }, pillars: ["twin_kalash_stacked_brass_pots", "kolam_marigold_rangoli", "brass_nilavilakku_standing_lamp"], layout: { opening: "card", countdown: "panels", events: "timeline", family: "figures", skin: "temple" } },
    colors: [
      { id: "temple-green", name: "Temple Green", dark: false, palette: { primaryLight: "40 110 70", primary: "28 86 52", primaryDeep: "18 60 36", accentLight: "226 190 110", accent: "199 154 43", accentDeep: "150 110 20", ivory: "255 250 234", ivoryDeep: "236 226 184", champagne: "234 222 172", sand: "226 216 176", paper: "246 240 212", wash: "214 200 120", ink: "36 48 34", inkSoft: "86 96 76", onArt: "28 86 52", onArtFill: "255 250 234" } },
      { id: "kanjeevaram-night", name: "Kanjeevaram Night", dark: true, palette: { primaryLight: "242 214 140", primary: "232 196 106", primaryDeep: "201 162 69", accentLight: "235 203 133", accent: "212 174 85", accentDeep: "168 134 46", ivory: "44 16 41", ivoryDeep: "58 22 54", champagne: "70 27 65", sand: "58 22 54", paper: "30 10 28", wash: "107 42 95", ink: "246 233 214", inkSoft: "214 194 166", onArt: "94 26 80", onArtFill: "255 250 234" } },
      { id: "sandalwood", name: "Sandalwood", dark: false, palette: { primaryLight: "148 83 42", primary: "122 62 26", primaryDeep: "85 42 16", accentLight: "220 187 124", accent: "185 138 62", accentDeep: "138 98 36", ivory: "255 248 238", ivoryDeep: "240 224 200", champagne: "238 219 192", sand: "229 211 184", paper: "245 232 212", wash: "226 192 140", ink: "62 42 28", inkSoft: "110 90 72", onArt: "122 62 26", onArtFill: "255 248 238" } },
    ],
  },
  {
    id: "kerala",
    name: "Kasavu",
    tagline: "A Kerala wedding in cream and gold — nilavilakku, mandap and a sadya feast.",
    tier: "Premium",
    tags: ["South Indian", "Hindu"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "dark_temple_maroon_gold_lamp_frame", ratio: "772/1000", box: [24, 30, 52, 38], shape: "tall", nameCqw: 18 }, hang: "hanging_floral_latkan_strands", feet: null, garland: "white_floral_olive_foliage_divider_dark", corner: "corner_ornament_south_indian_temple_mogra", figures: { bride: "bride_south_indian_kanchipuram_saree", groom: "groom_south_indian_silk_veshti_angavastram" }, eventArt: { haldi: ["kolam_marigold_rangoli"], rings: ["sadya_banana_leaf_wedding_feast"], vivah: ["carved_wooden_mandap_banana_leaves", "south_indian_wedding_walk_couple"] }, pillars: ["brass_nilavilakku_standing_lamp", "sadya_banana_leaf_wedding_feast", "twin_kalash_stacked_brass_pots"], layout: { opening: "card", countdown: "circles", events: "tiles", family: "medallions", skin: "kasavu" } },
    colors: [
      { id: "kasavu", name: "Kasavu Cream", dark: false, palette: { primaryLight: "142 42 30", primary: "116 32 26", primaryDeep: "82 20 16", accentLight: "230 201 126", accent: "201 162 74", accentDeep: "152 116 30", ivory: "255 252 242", ivoryDeep: "246 235 207", champagne: "243 228 192", sand: "234 223 196", paper: "251 245 230", wash: "233 208 142", ink: "60 42 24", inkSoft: "108 86 56", onArt: "116 32 26", onArtFill: "255 252 242" } },
      { id: "temple-maroon", name: "Temple Maroon", dark: true, palette: { primaryLight: "240 213 148", primary: "227 194 122", primaryDeep: "198 162 87", accentLight: "234 207 149", accent: "203 168 94", accentDeep: "166 134 60", ivory: "58 18 16", ivoryDeep: "72 23 26", champagne: "84 28 32", sand: "72 23 26", paper: "42 12 11", wash: "122 42 30", ink: "246 234 210", inkSoft: "216 198 166", onArt: "116 32 26", onArtFill: "255 252 242" } },
      { id: "banana-leaf", name: "Banana Leaf", dark: false, palette: { primaryLight: "47 107 58", primary: "34 85 44", primaryDeep: "22 61 30", accentLight: "226 200 120", accent: "196 158 68", accentDeep: "146 116 30", ivory: "253 252 242", ivoryDeep: "234 240 216", champagne: "230 236 205", sand: "220 228 198", paper: "245 247 234", wash: "201 220 154", ink: "34 48 30", inkSoft: "82 96 74", onArt: "34 85 44", onArtFill: "253 252 242" } },
    ],
  },
  {
    id: "midnight-soiree",
    name: "Midnight Soirée",
    tagline: "A starlit reception in midnight navy and gold, under festoon lights.",
    tier: "Signature",
    tags: ["Reception", "Modern"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "gilded_night_style_midnight_navy_gold", ratio: "768/1376", box: [20, 22, 60, 56], shape: "tall", nameCqw: 17, onDark: true }, hang: null, toran: "festoon_string_lights_dark_navy_gold", feet: null, garland: "white_floral_olive_foliage_divider_dark", corner: "corner_ornament_midnight_navy_baroque", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, eventArt: { haldi: ["mehendi_bride_friends"], rings: ["reception_couple_on_sofa_floral_arch"], vivah: ["dulha_dulhan_varmala"] }, pillars: ["banquet_dinner_table_line_art", "festoon_string_lights_cream", "white_floral_olive_foliage_divider_dark"], layout: { opening: "card", countdown: "minimal", events: "timeline", family: "names", skin: "midnight" } },
    colors: [
      { id: "midnight", name: "Midnight Navy", dark: true, palette: { primaryLight: "240 220 170", primary: "229 201 138", primaryDeep: "200 168 102", accentLight: "228 205 156", accent: "201 170 108", accentDeep: "158 132 74", ivory: "21 32 58", ivoryDeep: "28 42 72", champagne: "34 50 84", sand: "28 42 72", paper: "11 19 36", wash: "44 66 112", ink: "238 232 218", inkSoft: "191 183 166", onArt: "28 42 72", onArtFill: "253 252 248" } },
      { id: "champagne-night", name: "Champagne Night", dark: false, palette: { primaryLight: "44 62 102", primary: "30 46 82", primaryDeep: "19 32 60", accentLight: "226 203 152", accent: "196 168 108", accentDeep: "148 120 62", ivory: "255 252 246", ivoryDeep: "242 236 222", champagne: "238 230 210", sand: "230 221 200", paper: "248 244 235", wash: "228 214 180", ink: "30 36 51", inkSoft: "92 98 116", onArt: "30 46 82", onArtFill: "255 252 246" } },
      { id: "onyx", name: "Onyx & Gold", dark: true, palette: { primaryLight: "242 223 174", primary: "232 204 142", primaryDeep: "203 174 106", accentLight: "230 208 160", accent: "204 174 112", accentDeep: "160 134 74", ivory: "27 27 30", ivoryDeep: "37 37 42", champagne: "45 45 51", sand: "37 37 42", paper: "17 17 19", wash: "58 58 64", ink: "239 235 226", inkSoft: "189 184 174", onArt: "42 42 48", onArtFill: "253 252 248" } },
    ],
  },
  {
    id: "phulkari",
    name: "Phulkari",
    tagline: "A Sikh Anand Karaj — phulkari embroidery, kaleere and ੴ in Gurmukhi.",
    tier: "Signature",
    tags: ["Punjabi", "Sikh"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "phulkari_frame", ratio: "1600/2000", box: [21, 26, 58, 48], shape: "tall", nameCqw: 16 }, onArt: true, hang: "bridal_kaleere_hangings", feet: ["dholak_haldi_bowls", "bridal_doli_palanquin"], garland: "hanging_marigold_corner_garlands", corner: "phulkari_corner", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, closing: ["dholak_haldi_bowls", "bridal_kaleere_hangings", "indian_sweets_mithai_platter"], eventArt: { haldi: ["dholak_haldi_bowls"], rings: ["sangeet_couple_dholak_dancers"], vivah: ["bridal_doli_palanquin"] }, pillars: ["bridal_kaleere_hangings", "sangeet_couple_dholak_dancers", "bridal_doli_palanquin"], layout: { opening: "card", countdown: "circles", events: "cards", family: "figures", skin: "festive" } },
    colors: [
      { id: "phulkari", name: "Phulkari", dark: false, palette: { primaryLight: "180 75 93", primary: "163 36 58", primaryDeep: "114 25 41", accentLight: "233 188 110", accent: "224 160 48", accentDeep: "168 120 36", ivory: "255 248 236", ivoryDeep: "249 232 202", champagne: "246 223 183", sand: "248 229 195", paper: "252 240 219", wash: "240 204 142", ink: "62 14 22", inkSoft: "112 70 77", onArt: "142 27 43", onArtFill: "255 248 236" } },
      { id: "mustard", name: "Mustard Field", dark: false, palette: { primaryLight: "159 107 57", primary: "138 74 14", primaryDeep: "97 52 10", accentLight: "228 192 111", accent: "217 165 49", accentDeep: "163 124 37", ivory: "255 249 232", ivoryDeep: "248 234 199", champagne: "244 225 181", sand: "247 231 192", paper: "252 241 216", wash: "236 207 140", ink: "52 28 5", inkSoft: "103 82 62", onArt: "142 27 43", onArtFill: "255 249 232" } },
      { id: "lohri-night", name: "Lohri Night", dark: true, palette: { primaryLight: "243 205 129", primary: "240 192 98", primaryDeep: "206 165 84", accentLight: "242 200 117", accent: "221 177 90", accentDeep: "180 144 74", ivory: "49 25 30", ivoryDeep: "58 34 40", champagne: "67 44 49", sand: "58 34 40", paper: "36 10 16", wash: "97 65 41", ink: "245 233 212", inkSoft: "214 196 168", onArt: "142 27 43", onArtFill: "251 243 226" } },
    ],
  },
  {
    id: "cathedral",
    name: "Cathedral",
    tagline: "Grand and formal — a navy baroque frame, bells and candlelight.",
    tier: "Signature",
    tags: ["Christian", "Dark", "Royal"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "midnight_navy_baroque_photo_frame_blank", ratio: "736/1000", box: [24, 24, 52, 52], shape: "tall", nameCqw: 17, onDark: true }, hang: null, feet: null, garland: "wedding_bells_bow_gold", corner: "corner_ornament_midnight_navy_baroque", symbols: null, flowers: ["single_ivory_rose_bud_drop_asset", "single_pink_rose_drop_asset", "single_mogra_jasmine_drop_asset"], closing: ["wedding_rings_florals", "wedding_bells_bow_gold", "rose_floral_bouquet"], eventArt: { haldi: ["banquet_dinner_table_line_art"], rings: ["wedding_rings_florals"], vivah: ["chapel_window_gold", "wedding_bells_bow_gold"] }, pillars: ["wedding_rings_florals", "cross_olive_wreath_gold", "wedding_bells_bow_gold"], layout: { opening: "card", countdown: "panels", events: "cards", family: "names", skin: "regal" } },
    colors: [
      { id: "navy", name: "Navy & Gold", dark: true, palette: { primaryLight: "229 208 161", primary: "223 196 138", primaryDeep: "192 169 119", accentLight: "227 203 152", accent: "205 180 127", accentDeep: "167 147 104", ivory: "28 36 51", ivoryDeep: "38 45 60", champagne: "48 55 68", sand: "38 45 60", paper: "14 22 38", wash: "77 74 68", ink: "245 233 212", inkSoft: "214 196 168", onArt: "31 47 82", onArtFill: "251 243 226" } },
      { id: "ivory-cathedral", name: "Ivory", dark: false, palette: { primaryLight: "75 89 120", primary: "36 52 90", primaryDeep: "25 36 63", accentLight: "205 180 140", accent: "184 148 90", accentDeep: "138 111 68", ivory: "251 248 241", ivoryDeep: "239 230 214", champagne: "232 220 199", sand: "236 226 208", paper: "245 239 227", wash: "218 198 166", ink: "14 20 34", inkSoft: "70 75 87", onArt: "36 52 90", onArtFill: "251 248 241" } },
      { id: "wine", name: "Wine", dark: true, palette: { primaryLight: "230 205 156", primary: "224 192 131", primaryDeep: "193 165 113", accentLight: "228 200 146", accent: "206 177 121", accentDeep: "168 144 98", ivory: "44 26 32", ivoryDeep: "53 35 42", champagne: "62 45 51", sand: "53 35 42", paper: "31 11 18", wash: "89 65 52", ink: "245 233 212", inkSoft: "214 196 168", onArt: "94 26 44", onArtFill: "251 243 226" } },
    ],
  },
  {
    id: "mehfil",
    name: "Mehfil",
    tagline: "An emerald nikah — a floral parda arch, crescent lanterns and jasmine.",
    tier: "Signature",
    tags: ["Nikah", "Muslim"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "nikah_floral_parda_curtain", ratio: "893/932", box: [29, 36, 42, 40], shape: "tall", fill: true, nameCqw: 18 }, hang: "mughal_fanoos_crescent_dark_emerald", feet: ["nikah_attar_dates_dry_fruit_tray", "nikah_arsi_mushaf_signing_tray"], garland: "white_floral_olive_foliage_divider_dark", corner: "corner_vine_hanging_lantern", figures: { bride: "bride_muslim_nikah_gharara_veil", groom: "groom_muslim_nikah_black_velvet_achkan" }, symbols: null, flowers: ROSE_FLOWERS, closing: ["nikah_attar_dates_dry_fruit_tray", "mughal_fanoos_crescent_cream", "nikah_arsi_mushaf_signing_tray"], eventArt: { haldi: ["mehendi_bride_friends"], rings: ["nikah_candlelit_mughal_stage"], vivah: ["nikah_dulha_dulhan", "nikah_arsi_mushaf_signing_tray"] }, pillars: ["nikah_attar_dates_dry_fruit_tray", "mughal_fanoos_crescent_dark_emerald", "nikah_arsi_mushaf_signing_tray"], layout: { opening: "card", countdown: "circles", events: "cards", family: "figures", skin: "mughal" } },
    colors: [
      { id: "emerald", name: "Emerald", dark: false, palette: { primaryLight: "71 123 107", primary: "31 94 74", primaryDeep: "22 66 52", accentLight: "214 184 134", accent: "196 154 82", accentDeep: "147 116 62", ivory: "251 246 234", ivoryDeep: "241 229 207", champagne: "236 220 191", sand: "239 226 201", paper: "246 238 220", wash: "224 200 158", ink: "12 36 28", inkSoft: "68 88 82", onArt: "31 94 74", onArtFill: "251 246 234" } },
      { id: "emerald-night", name: "Emerald Night", dark: true, palette: { primaryLight: "230 206 152", primary: "224 194 126", primaryDeep: "193 167 108", accentLight: "228 201 141", accent: "206 178 116", accentDeep: "168 146 94", ivory: "26 55 46", ivoryDeep: "35 63 55", champagne: "45 72 64", sand: "35 63 55", paper: "11 42 33", wash: "75 88 61", ink: "245 233 212", inkSoft: "214 196 168", onArt: "31 94 74", onArtFill: "251 243 226" } },
      { id: "pearl-rose", name: "Pearl Rose", dark: false, palette: { primaryLight: "172 107 123", primary: "154 74 94", primaryDeep: "108 52 66", accentLight: "214 184 134", accent: "196 154 82", accentDeep: "147 116 62", ivory: "255 247 243", ivoryDeep: "244 230 214", champagne: "238 221 198", sand: "242 227 208", paper: "250 239 229", wash: "226 200 162", ink: "59 28 36", inkSoft: "108 82 88", onArt: "154 74 94", onArtFill: "255 247 243" } },
    ],
  },
  {
    id: "chapel",
    name: "Chapel",
    tagline: "Pure and simple — a gold chapel window, olive leaves and English only.",
    tier: "Premium",
    tags: ["Christian", "Minimal"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "chapel_window_gold", ratio: "1600/2200", box: [22, 38, 56, 40], shape: "tall", nameCqw: 16 }, onArt: true, hang: null, feet: null, garland: "wedding_bells_bow_gold", corner: "corner_gold_filigree_bracket", symbols: null, flowers: ["single_ivory_rose_bud_drop_asset", "single_mogra_jasmine_drop_asset", "single_pink_rose_drop_asset"], closing: ["rose_floral_bouquet", "wedding_bells_bow_gold", "wedding_rings_florals"], eventArt: { haldi: ["banquet_dinner_table_line_art"], rings: ["wedding_rings_florals"], vivah: ["chapel_window_gold"] }, pillars: ["wedding_rings_florals", "cross_olive_wreath_gold", "wedding_bells_bow_gold"], layout: { opening: "minimal", countdown: "minimal", events: "list", family: "names", skin: "minimal" } },
    colors: [
      { id: "white-gold", name: "White & Gold", dark: false, palette: { primaryLight: "121 112 98", primary: "91 81 64", primaryDeep: "64 57 45", accentLight: "205 182 140", accent: "184 151 90", accentDeep: "138 113 68", ivory: "255 254 250", ivoryDeep: "242 235 221", champagne: "235 225 205", sand: "239 231 215", paper: "249 245 236", wash: "220 202 170", ink: "35 31 24", inkSoft: "88 85 78", onArt: "91 81 64", onArtFill: "255 254 250" } },
      { id: "sage", name: "Sage", dark: false, palette: { primaryLight: "111 125 103", primary: "79 97 70", primaryDeep: "55 68 49", accentLight: "198 184 145", accent: "174 154 98", accentDeep: "130 116 74", ivory: "251 252 247", ivoryDeep: "237 234 220", champagne: "229 225 205", sand: "234 230 214", paper: "244 243 234", wash: "212 203 172", ink: "30 37 27", inkSoft: "83 90 81", onArt: "79 97 70", onArtFill: "251 252 247" } },
      { id: "night-chapel", name: "Night Chapel", dark: true, palette: { primaryLight: "227 208 163", primary: "220 196 140", primaryDeep: "189 169 120", accentLight: "224 203 154", accent: "202 180 129", accentDeep: "165 147 105", ivory: "35 37 42", ivoryDeep: "44 46 51", champagne: "54 55 60", sand: "44 46 51", paper: "21 23 28", wash: "81 75 62", ink: "245 233 212", inkSoft: "214 196 168", onArt: "62 58 48", onArtFill: "251 243 226" } },
    ],
  },
  {
    id: "qubool-hai",
    name: "Qubool Hai",
    tagline: "Ivory satin, a wax-sealed envelope and quiet gold — an elegant nikah card.",
    tier: "Premium",
    tags: ["Nikah", "Muslim", "Modern"],
    placeholder: false,
    art: { frame: { kind: "below", art: "qubool_hai_style_ivory_embossed_satin", ratio: "768/1376", photo: true }, hang: null, feet: null, garland: "floral_ribbon_scroll_banner", corner: "corner_ornament_mughal_burgundy_gold", figures: { bride: "bride_muslim_nikah_gharara_veil", groom: "groom_muslim_nikah_black_velvet_achkan" }, symbols: null, flowers: ROSE_FLOWERS, closing: ["nikah_attar_dates_dry_fruit_tray", "mughal_fanoos_crescent_cream", "nikah_arsi_mushaf_signing_tray"], eventArt: { haldi: ["mehendi_bride_friends"], rings: ["nikah_candlelit_mughal_stage"], vivah: ["nikah_dulha_dulhan"] }, pillars: ["nikah_attar_dates_dry_fruit_tray", "mughal_fanoos_crescent_cream", "nikah_arsi_mushaf_signing_tray"], layout: { opening: "minimal", countdown: "panels", events: "list", family: "medallions", skin: "regal" } },
    colors: [
      { id: "satin", name: "Ivory Satin", dark: false, palette: { primaryLight: "136 107 84", primary: "110 75 46", primaryDeep: "77 52 32", accentLight: "205 179 140", accent: "184 146 90", accentDeep: "138 110 68", ivory: "251 247 240", ivoryDeep: "239 229 213", champagne: "232 219 198", sand: "236 225 207", paper: "245 238 226", wash: "218 196 165", ink: "42 28 17", inkSoft: "94 82 73", onArt: "110 75 46", onArtFill: "251 247 240" } },
      { id: "rosewood", name: "Rosewood", dark: false, palette: { primaryLight: "146 84 94", primary: "122 46 59", primaryDeep: "85 32 41", accentLight: "212 184 140", accent: "194 154 90", accentDeep: "146 116 68", ivory: "253 245 242", ivoryDeep: "242 229 215", champagne: "236 220 199", sand: "240 225 209", paper: "248 237 228", wash: "224 200 166", ink: "46 17 22", inkSoft: "98 73 77", onArt: "122 46 59", onArtFill: "253 245 242" } },
      { id: "noir-gold", name: "Noir & Gold", dark: true, palette: { primaryLight: "225 201 152", primary: "217 188 126", primaryDeep: "187 162 108", accentLight: "222 196 141", accent: "200 173 116", accentDeep: "163 141 94", ivory: "34 32 30", ivoryDeep: "44 42 40", champagne: "53 51 49", sand: "44 42 40", paper: "20 18 16", wash: "79 69 49", ink: "245 233 212", inkSoft: "214 196 168", onArt: "110 75 46", onArtFill: "251 243 226" } },
    ],
  },
  {
    id: "nikah",
    name: "Noor — Nikah",
    tagline: "A Mughal-inspired nikah — mehrab arches, lanterns and a crescent moon.",
    tier: "Signature",
    tags: ["Nikah", "Muslim"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "mughal_mehrab_arch_frame_dark_burgundy", ratio: "765/1000", box: [20, 38, 60, 46], shape: "tall", nameCqw: 17, onDark: true }, hang: "mughal_fanoos_crescent_cream", feet: ["nikah_attar_dates_dry_fruit_tray", "nikah_arsi_mushaf_signing_tray"], garland: "white_floral_olive_foliage_divider_dark", corner: "corner_ornament_mughal_burgundy_gold", figures: { bride: "bride_muslim_nikah_gharara_veil", groom: "groom_muslim_nikah_black_velvet_achkan" }, symbols: null, flowers: ROSE_FLOWERS, closing: ["nikah_attar_dates_dry_fruit_tray", "mughal_fanoos_crescent_cream", "nikah_arsi_mushaf_signing_tray"], eventArt: { haldi: ["mehendi_bride_friends"], rings: ["nikah_candlelit_mughal_stage"], vivah: ["nikah_dulha_dulhan", "nikah_arsi_mushaf_signing_tray"] }, pillars: ["nikah_attar_dates_dry_fruit_tray", "mughal_fanoos_crescent_cream", "nikah_arsi_mushaf_signing_tray"], layout: { opening: "card", countdown: "arches", events: "tiles", family: "medallions", skin: "mughal" } },
    colors: [
      { id: "ivory-noor", name: "Ivory Noor", dark: false, palette: { primaryLight: "138 42 64", primary: "110 26 46", primaryDeep: "78 16 32", accentLight: "228 199 136", accent: "196 158 82", accentDeep: "148 116 44", ivory: "255 251 243", ivoryDeep: "245 232 214", champagne: "242 226 204", sand: "234 218 202", paper: "250 243 232", wash: "233 207 160", ink: "58 32 38", inkSoft: "110 82 88", onArt: "110 26 46", onArtFill: "255 251 243" } },
      { id: "burgundy-noor", name: "Burgundy Noor", dark: true, palette: { primaryLight: "242 215 160", primary: "230 196 130", primaryDeep: "201 165 94", accentLight: "235 208 154", accent: "205 168 98", accentDeep: "168 134 62", ivory: "58 14 26", ivoryDeep: "72 20 35", champagne: "84 26 43", sand: "72 20 35", paper: "41 8 18", wash: "122 30 54", ink: "246 232 214", inkSoft: "217 195 168", onArt: "110 26 46", onArtFill: "255 251 243" } },
      { id: "emerald-noor", name: "Emerald Noor", dark: true, palette: { primaryLight: "239 214 156", primary: "226 196 126", primaryDeep: "196 163 90", accentLight: "232 206 150", accent: "200 166 94", accentDeep: "162 132 60", ivory: "14 46 37", ivoryDeep: "19 58 47", champagne: "24 70 58", sand: "19 58 47", paper: "8 33 26", wash: "30 90 71", ink: "238 233 214", inkSoft: "198 190 160", onArt: "30 86 49", onArtFill: "255 251 243" } },
    ],
  },
  {
    id: "ever-after",
    name: "Ever After",
    tagline: "A garden wedding — a ribboned crest, roses and soft dusty blue.",
    tier: "Premium",
    tags: ["Christian", "Garden"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "oval_bow_crest_frame_cream_blank", ratio: "760/1000", box: [22, 32, 56, 46], shape: "tall", nameCqw: 17 }, hang: null, toran: "festoon_string_lights_cream", feet: ["rose_floral_bouquet", "rose_floral_bouquet"], garland: "floral_garland_swag", corner: "corner_ornament_ivory_blush_floral", symbols: null, flowers: ["single_pink_rose_drop_asset", "single_ivory_rose_bud_drop_asset", "single_mogra_jasmine_drop_asset"], closing: ["rose_floral_bouquet", "wedding_rings_florals", "rose_floral_bouquet"], eventArt: { haldi: ["banquet_dinner_table_line_art"], rings: ["wedding_rings_florals"], vivah: ["modern_wedding_venue_glass_pavilion_terrace", "wedding_bells_bow_gold"] }, pillars: ["wedding_rings_florals", "cross_olive_wreath_gold", "wedding_bells_bow_gold"], layout: { opening: "card", countdown: "circles", events: "timeline", family: "names", skin: "garden" } },
    colors: [
      { id: "dusty-blue", name: "Dusty Blue", dark: false, palette: { primaryLight: "98 120 144", primary: "63 90 120", primaryDeep: "44 63 84", accentLight: "205 184 145", accent: "184 154 98", accentDeep: "138 116 74", ivory: "248 250 252", ivoryDeep: "236 233 224", champagne: "230 223 209", sand: "234 229 218", paper: "242 241 238", wash: "216 202 175", ink: "24 34 46", inkSoft: "78 87 97", onArt: "63 90 120", onArtFill: "248 250 252" } },
      { id: "blush", name: "Blush", dark: false, palette: { primaryLight: "173 111 123", primary: "155 79 94", primaryDeep: "108 55 66", accentLight: "211 188 151", accent: "192 160 106", accentDeep: "144 120 80", ivory: "255 248 246", ivoryDeep: "244 232 221", champagne: "237 223 207", sand: "241 229 215", paper: "249 240 233", wash: "224 204 176", ink: "59 30 36", inkSoft: "109 83 88", onArt: "155 79 94", onArtFill: "255 248 246" } },
      { id: "twilight", name: "Twilight", dark: true, palette: { primaryLight: "227 206 165", primary: "220 194 142", primaryDeep: "189 167 122", accentLight: "224 201 156", accent: "202 178 131", accentDeep: "165 146 106", ivory: "34 41 51", ivoryDeep: "44 50 60", champagne: "53 59 68", sand: "44 50 60", paper: "20 27 38", wash: "80 77 69", ink: "245 233 212", inkSoft: "214 196 168", onArt: "63 90 120", onArtFill: "251 243 226" } },
    ],
  },
  {
    id: "royal-peacock",
    name: "Royal Peacock",
    tagline: "Rajasthani jharokhas and peacock blues with antique gold.",
    tier: "Premium",
    tags: ["Hindu", "Royal"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "jharokha_arch_window", ratio: "728/1100", box: [31.1, 33.7, 37.6, 37.4], shape: "tall", round: false, fill: true, nameCqw: 23 }, hang: null, toran: "royal_peacock_pair_scroll", feet: ["bridal_chhatri_umbrella", "sindoor_box_bridal_bangles"], garland: "royal_peacock_pair_scroll", corner: "corner_ornament_emerald_peacock_gold", onArt: true, layout: { opening: "gate", countdown: "panels", events: "timeline", family: "medallions", skin: "regal" } },
    colors: [
      { id: "peacock-teal", name: "Peacock Teal", dark: false, palette: { primaryLight: "26 104 124", primary: "15 76 92", primaryDeep: "8 50 64", accentLight: "226 196 116", accent: "201 162 39", accentDeep: "150 116 20", ivory: "250 247 238", ivoryDeep: "222 230 222", champagne: "226 232 214", sand: "214 222 208", paper: "234 240 234", wash: "176 210 200", ink: "26 44 50", inkSoft: "76 96 100", onArt: "15 76 92", onArtFill: "250 247 238" } },
      { id: "midnight-peacock", name: "Midnight Peacock", dark: true, palette: { primaryLight: "240 217 152", primary: "230 200 115", primaryDeep: "200 168 78", accentLight: "230 202 134", accent: "205 169 79", accentDeep: "160 131 48", ivory: "11 46 58", ivoryDeep: "16 58 72", champagne: "20 69 86", sand: "16 58 72", paper: "6 32 42", wash: "27 92 110", ink: "237 238 228", inkSoft: "191 202 196", onArt: "15 76 92", onArtFill: "250 247 238" } },
      { id: "royal-jade", name: "Royal Jade", dark: false, palette: { primaryLight: "46 122 98", primary: "31 94 74", primaryDeep: "20 63 50", accentLight: "224 199 126", accent: "194 160 70", accentDeep: "142 116 38", ivory: "251 250 242", ivoryDeep: "226 235 223", champagne: "228 235 216", sand: "216 226 210", paper: "238 243 234", wash: "191 216 200", ink: "30 48 42", inkSoft: "90 110 102", onArt: "31 94 74", onArtFill: "251 250 242" } },
    ],
  },
  {
    id: "haldi-marigold",
    name: "Haldi Marigold",
    tagline: "Sunny turmeric yellow, marigold torans and a haldi-ready mood.",
    tier: "Premium",
    tags: ["Hindu", "Haldi & Mehendi"],
    placeholder: false,
    art: { frame: { kind: "inside", art: "floral_rangoli_mandala", ratio: "991/976", box: [27, 27, 46, 46], shape: "square", round: true, fill: true, nameCqw: 19 }, onArt: true, hang: null, toran: "marigold_mango_leaf_toran", feet: ["haldi_couple_umbrella", "mehendi_bride_friends"], garland: "hanging_marigold_corner_garlands", corner: "corner_ornament_haldi_marigold_bells", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, eventArt: { haldi: ["haldi_couple_umbrella"], rings: ["mehendi_bride_friends"], vivah: ["dulha_dulhan_varmala"] }, layout: { opening: "card", countdown: "circles", events: "timeline", family: "medallions", skin: "festive" } },
    colors: [
      { id: "sunshine", name: "Sunshine", dark: false, palette: { primaryLight: "196 84 28", primary: "168 62 14", primaryDeep: "120 42 8", accentLight: "240 196 92", accent: "222 150 20", accentDeep: "170 108 8", ivory: "255 248 226", ivoryDeep: "252 228 160", champagne: "250 222 150", sand: "240 214 160", paper: "253 238 190", wash: "250 200 90", ink: "70 40 18", inkSoft: "120 78 40", onArt: "168 62 14", onArtFill: "255 248 226" } },
      { id: "marigold-dusk", name: "Marigold Dusk", dark: true, palette: { primaryLight: "247 199 102", primary: "242 179 61", primaryDeep: "217 150 30", accentLight: "240 199 122", accent: "224 163 58", accentDeep: "184 122 24", ivory: "58 29 8", ivoryDeep: "71 36 11", champagne: "82 41 13", sand: "71 36 11", paper: "43 21 5", wash: "138 74 16", ink: "252 235 208", inkSoft: "224 197 158", onArt: "168 62 14", onArtFill: "255 248 226" } },
      { id: "mango-leaf", name: "Mango Leaf", dark: false, palette: { primaryLight: "85 127 44", primary: "63 107 30", primaryDeep: "42 74 18", accentLight: "237 198 106", accent: "212 154 30", accentDeep: "156 111 14", ivory: "255 251 234", ivoryDeep: "242 235 192", champagne: "239 230 180", sand: "230 221 178", paper: "247 240 204", wash: "220 210 122", ink: "46 58 28", inkSoft: "94 106 68", onArt: "63 107 30", onArtFill: "255 251 234" } },
    ],
  },
  {
    id: "garden-pastel",
    name: "Garden Reception",
    tagline: "A garden reception — a floral arch, a tufted sofa and soft festoon lights.",
    tier: "Premium",
    tags: ["Reception", "Modern"],
    placeholder: false,
    art: { frame: { kind: "below", art: "reception_floral_arch_tufted_sofa", ratio: "942/852" }, hang: null, toran: "festoon_string_lights_cream", feet: ["rose_floral_bouquet", "rose_floral_bouquet"], garland: "floral_garland_swag", corner: "corner_ornament_ivory_blush_floral", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, eventArt: { haldi: ["mehendi_bride_friends"], rings: ["reception_couple_on_sofa_floral_arch"], vivah: ["dulha_dulhan_varmala"] }, layout: { opening: "card", countdown: "circles", events: "tiles", family: "medallions", skin: "garden" } },
    colors: [
      { id: "blush", name: "Blush Garden", dark: false, palette: { primaryLight: "176 98 118", primary: "150 72 94", primaryDeep: "108 46 64", accentLight: "222 200 170", accent: "190 160 120", accentDeep: "140 112 76", ivory: "255 251 250", ivoryDeep: "246 230 228", champagne: "244 226 220", sand: "236 222 216", paper: "251 243 241", wash: "244 214 212", ink: "60 44 48", inkSoft: "112 92 96", onArt: "150 72 94", onArtFill: "255 251 250" } },
      { id: "lavender", name: "Lavender", dark: false, palette: { primaryLight: "132 102 166", primary: "106 76 140", primaryDeep: "75 51 102", accentLight: "220 203 174", accent: "185 160 122", accentDeep: "138 116 82", ivory: "253 251 255", ivoryDeep: "236 228 244", champagne: "238 230 242", sand: "226 218 234", paper: "246 241 250", wash: "220 205 235", ink: "52 40 62", inkSoft: "110 98 120", onArt: "106 76 140", onArtFill: "253 251 255" } },
      { id: "wine-rose-night", name: "Wine Rose Night", dark: true, palette: { primaryLight: "247 214 218", primary: "240 194 200", primaryDeep: "217 160 168", accentLight: "235 207 166", accent: "215 176 124", accentDeep: "174 134 84", ivory: "58 20 34", ivoryDeep: "71 25 42", champagne: "84 30 50", sand: "71 25 42", paper: "42 14 24", wash: "122 42 68", ink: "248 232 234", inkSoft: "217 192 196", onArt: "138 46 74", onArtFill: "255 251 250" } },
    ],
  },
  {
    id: "destination",
    name: "Destination",
    tagline: "A destination wedding — painted hills, a winding road and a vintage car.",
    tier: "Premium",
    tags: ["Modern", "Destination"],
    placeholder: false,
    art: { frame: { kind: "below", art: "rihla_style_vintage_car_painted_hills", ratio: "768/1376", photo: true }, hang: null, feet: null, garland: null, corner: "corner_ornament_ivory_blush_floral", figures: { bride: "bride_north_indian_crimson_lehenga", groom: "groom_north_indian_ivory_sherwani" }, eventArt: { haldi: ["mehendi_bride_friends"], rings: ["sangeet_couple_dholak_dancers"], vivah: ["reception_couple_on_sofa_floral_arch"] }, layout: { opening: "card", countdown: "minimal", events: "timeline", family: "names", skin: "postcard" } },
    colors: [
      { id: "riviera", name: "Riviera", dark: false, palette: { primaryLight: "62 114 102", primary: "47 93 80", primaryDeep: "30 64 54", accentLight: "220 199 154", accent: "194 162 106", accentDeep: "142 116 68", ivory: "255 253 248", ivoryDeep: "238 241 232", champagne: "236 235 221", sand: "226 228 214", paper: "247 245 238", wash: "207 224 212", ink: "35 48 44", inkSoft: "90 104 98", onArt: "47 93 80", onArtFill: "255 253 248" } },
      { id: "terracotta", name: "Terracotta", dark: false, palette: { primaryLight: "194 100 62", primary: "168 79 44", primaryDeep: "122 58 30", accentLight: "232 200 144", accent: "201 158 94", accentDeep: "152 116 58", ivory: "255 250 244", ivoryDeep: "246 230 216", champagne: "242 221 204", sand: "234 216 202", paper: "251 241 231", wash: "239 201 168", ink: "58 38 28", inkSoft: "110 84 70", onArt: "168 79 44", onArtFill: "255 250 244" } },
      { id: "dusk", name: "Dusk", dark: true, palette: { primaryLight: "242 207 168", primary: "232 185 140", primaryDeep: "201 154 108", accentLight: "235 205 168", accent: "208 168 120", accentDeep: "168 132 90", ivory: "36 30 48", ivoryDeep: "46 38 60", champagne: "54 45 70", sand: "46 38 60", paper: "24 20 31", wash: "74 58 92", ink: "239 230 234", inkSoft: "194 182 194", onArt: "46 38 60", onArtFill: "255 253 248" } },
    ],
  },
  {
    id: "minimal-ivory",
    name: "Minimal Ivory",
    tagline: "Calm, modern and airy — just your names, beautifully set.",
    tier: "Premium",
    tags: ["Modern", "Minimal"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_gold_filigree_bracket", layout: { opening: "minimal", countdown: "minimal", events: "list", family: "names", skin: "minimal" } },
    colors: [
      { id: "sage", name: "Sage", dark: false, palette: { primaryLight: "96 116 98", primary: "70 88 74", primaryDeep: "46 60 50", accentLight: "212 198 164", accent: "176 158 116", accentDeep: "130 114 80", ivory: "253 252 248", ivoryDeep: "236 232 220", champagne: "236 230 214", sand: "226 220 204", paper: "246 244 238", wash: "226 220 200", ink: "44 48 44", inkSoft: "104 108 100", onArt: "70 88 74", onArtFill: "253 252 248" } },
      { id: "blush", name: "Blush", dark: false, palette: { primaryLight: "163 100 114", primary: "138 76 88", primaryDeep: "100 53 66", accentLight: "224 203 174", accent: "194 162 126", accentDeep: "142 114 84", ivory: "255 252 251", ivoryDeep: "243 230 230", champagne: "242 228 224", sand: "234 219 216", paper: "250 244 242", wash: "238 214 214", ink: "58 44 48", inkSoft: "122 106 110", onArt: "138 76 88", onArtFill: "255 252 251" } },
      { id: "charcoal-night", name: "Charcoal Night", dark: true, palette: { primaryLight: "240 226 192", primary: "230 211 168", primaryDeep: "200 178 130", accentLight: "227 211 176", accent: "201 180 138", accentDeep: "156 136 98", ivory: "31 33 35", ivoryDeep: "42 44 47", champagne: "48 51 54", sand: "42 44 47", paper: "20 21 22", wash: "58 61 64", ink: "237 234 227", inkSoft: "189 184 174", onArt: "58 61 64", onArtFill: "253 252 248" } },
      { id: "midnight-navy", name: "Midnight Navy", dark: true, palette: { primaryLight: "240 220 170", primary: "229 201 138", primaryDeep: "200 168 102", accentLight: "228 205 156", accent: "201 170 108", accentDeep: "158 132 74", ivory: "21 32 58", ivoryDeep: "28 42 72", champagne: "34 50 84", sand: "28 42 72", paper: "13 21 38", wash: "44 66 112", ink: "238 232 218", inkSoft: "191 183 166", onArt: "28 42 72", onArtFill: "253 252 248" } },
    ],
  },
  {
    id: "mandir",
    name: "Mandir",
    tagline: "A lamplit temple at dusk, a red carpet, and the whole family walking in with you.",
    tier: "Signature",
    tags: ["Hindu", "Devotional"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_marigold_flower_drop_asset", "single_red_rose_drop"], petal: "red_rose_petal", scene: { kind: "painting", curtain: "maroon", art: "mandir", alt: "A temple hung with garlands at dusk, a red carpet leading to its lamps", rise: 22, lamps: [[13.9, 71.8, 10], [92.5, 71.8, 10], [20.3, 81.7, 9], [86.3, 82, 9], [30.4, 68.4, 6], [75.5, 68.7, 6], [52, 51, 14]] }, layout: { opening: "scene", countdown: "minimal", events: "list", family: "names", skin: "scene" } },
    colors: [
      { id: "sandstone", name: "Sandstone", dark: false, palette: { primaryLight: "168 52 48", primary: "132 26 30", primaryDeep: "94 14 18", accentLight: "236 206 152", accent: "194 144 82", accentDeep: "134 86 30", ivory: "255 250 241", ivoryDeep: "247 230 208", champagne: "248 232 210", sand: "238 216 188", paper: "251 241 227", wash: "240 204 160", ink: "64 36 28", inkSoft: "114 80 64", onArt: "132 26 30", onArtFill: "255 250 241" } },
      { id: "deep-aarti", name: "Aarti Night", dark: true, palette: { primaryLight: "252 222 160", primary: "244 206 132", primaryDeep: "218 172 92", accentLight: "246 220 162", accent: "180 136 74", accentDeep: "228 184 108", ivory: "66 14 20", ivoryDeep: "80 20 27", champagne: "94 26 34", sand: "86 23 30", paper: "44 7 12", wash: "140 40 36", ink: "250 236 218", inkSoft: "220 184 166", onArt: "112 18 26", onArtFill: "255 248 234" } },
      { id: "sandhya", name: "Sandhya", dark: true, palette: { primaryLight: "250 218 178", primary: "242 200 150", primaryDeep: "216 168 112", accentLight: "242 214 168", accent: "170 134 96", accentDeep: "220 180 130", ivory: "42 36 70", ivoryDeep: "52 45 84", champagne: "62 54 98", sand: "57 50 90", paper: "28 23 50", wash: "104 76 130", ink: "246 238 240", inkSoft: "198 188 210", onArt: "84 30 58", onArtFill: "255 248 240" } },
    ],
  },
  {
    id: "ivory-palace",
    name: "Ivory Palace",
    tagline: "A chandelier lights, ivory sheers draw back, and the lake palace is yours.",
    tier: "Signature",
    tags: ["Hindu", "Christian", "Royal"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_mogra_jasmine_drop_asset", "single_ivory_rose_bud_drop_asset"], petal: "single_mogra_jasmine_drop_asset", world: "ivory", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "ivory-champagne", name: "Ivory & Champagne", dark: false, palette: { primaryLight: "150 116 62", primary: "116 84 36", primaryDeep: "82 58 20", accentLight: "236 218 178", accent: "192 160 102", accentDeep: "130 100 46", ivory: "255 254 250", ivoryDeep: "246 238 222", champagne: "248 240 224", sand: "236 226 206", paper: "252 247 238", wash: "238 222 190", ink: "62 50 34", inkSoft: "112 96 74", onArt: "116 84 36", onArtFill: "255 254 250" } },
      { id: "champagne-dusk", name: "Champagne Dusk", dark: true, palette: { primaryLight: "252 238 208", primary: "242 222 180", primaryDeep: "216 190 142", accentLight: "242 224 184", accent: "166 142 100", accentDeep: "220 192 142", ivory: "58 48 40", ivoryDeep: "72 60 50", champagne: "84 70 58", sand: "78 65 54", paper: "42 34 28", wash: "126 104 78", ink: "252 246 234", inkSoft: "214 200 180", onArt: "92 68 34", onArtFill: "255 252 244" } },
    ],
  },
  {
    id: "midnight-royal",
    name: "Midnight Royal",
    tagline: "An eclipse, a ring of gold, and a palace lit by a full moon.",
    tier: "Signature",
    tags: ["Hindu", "Royal", "Dark", "Reception"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_red_rose_drop", "single_pink_rose_drop_asset"], petal: "red_rose_petal", world: "midnight", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "midnight-gold", name: "Midnight & Gold", dark: true, palette: { primaryLight: "255 236 180", primary: "244 214 138", primaryDeep: "214 176 92", accentLight: "246 220 152", accent: "158 122 62", accentDeep: "222 182 98", ivory: "18 17 24", ivoryDeep: "29 27 36", champagne: "38 35 44", sand: "34 31 40", paper: "8 8 13", wash: "82 62 32", ink: "250 244 230", inkSoft: "200 188 166", onArt: "46 32 12", onArtFill: "255 250 236" } },
      { id: "bronze", name: "Bronze", dark: true, palette: { primaryLight: "255 226 190", primary: "238 194 146", primaryDeep: "204 152 104", accentLight: "240 200 156", accent: "158 108 72", accentDeep: "220 164 116", ivory: "36 22 17", ivoryDeep: "49 31 24", champagne: "60 39 30", sand: "54 35 27", paper: "21 12 9", wash: "116 72 44", ink: "252 240 228", inkSoft: "210 184 162", onArt: "78 40 20", onArtFill: "255 248 240" } },
    ],
  },
  {
    id: "road-to-forever",
    name: "Road to Forever",
    tagline: "The crossing gate lifts and a little vintage car sets off, with you along for the ride.",
    tier: "Signature",
    tags: ["Hindu", "Christian", "Modern", "Destination"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_mogra_jasmine_drop_asset", "single_ivory_rose_bud_drop_asset"], petal: "single_mogra_jasmine_drop_asset", world: "road", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "terracotta-sage", name: "Terracotta & Sage", dark: false, palette: { primaryLight: "184 86 54", primary: "148 58 32", primaryDeep: "106 38 18", accentLight: "232 206 150", accent: "172 142 92", accentDeep: "116 88 44", ivory: "255 251 240", ivoryDeep: "242 232 208", champagne: "244 234 210", sand: "230 220 194", paper: "250 243 226", wash: "222 204 164", ink: "58 46 34", inkSoft: "106 92 70", onArt: "148 58 32", onArtFill: "255 251 240" } },
      { id: "sunset-drive", name: "Sunset Drive", dark: true, palette: { primaryLight: "255 226 186", primary: "250 200 146", primaryDeep: "224 160 108", accentLight: "248 214 160", accent: "170 126 92", accentDeep: "232 176 118", ivory: "62 36 40", ivoryDeep: "78 48 50", champagne: "90 56 58", sand: "84 52 54", paper: "42 23 29", wash: "150 78 58", ink: "254 242 226", inkSoft: "220 194 176", onArt: "120 46 26", onArtFill: "255 250 240" } },
    ],
  },
  {
    id: "sacred-mandir",
    name: "Sacred Mandir",
    tagline: "Ring the bell: the lamps light, dawn breaks and the temple welcomes you.",
    tier: "Signature",
    tags: ["Hindu", "Devotional"],
    placeholder: false,
    art: { frame: { kind: "type" }, hang: null, feet: null, garland: null, corner: "corner_floral_gold_frame", closing: null, flowers: ["single_marigold_flower_drop_asset", "single_red_rose_drop"], petal: "red_rose_petal", world: "temple", layout: { opening: "world", countdown: "minimal", events: "timeline", family: "names", skin: "scene" } },
    colors: [
      { id: "saffron-cream", name: "Saffron & Cream", dark: false, palette: { primaryLight: "190 84 20", primary: "156 58 10", primaryDeep: "112 38 4", accentLight: "244 208 128", accent: "204 148 48", accentDeep: "136 92 14", ivory: "255 251 240", ivoryDeep: "252 236 204", champagne: "253 234 198", sand: "246 220 172", paper: "255 244 222", wash: "252 206 128", ink: "72 38 14", inkSoft: "122 84 48", onArt: "156 58 10", onArtFill: "255 251 240" } },
      { id: "temple-gold", name: "Temple Night", dark: true, palette: { primaryLight: "255 226 156", primary: "248 206 118", primaryDeep: "222 170 76", accentLight: "250 220 150", accent: "186 138 62", accentDeep: "232 184 92", ivory: "72 28 10", ivoryDeep: "88 38 16", champagne: "102 46 20", sand: "94 42 18", paper: "48 17 6", wash: "160 78 24", ink: "255 240 216", inkSoft: "226 194 154", onArt: "130 50 10", onArtFill: "255 250 236" } },
    ],
  },
];

export const themeById = (id: string) => themes.find((t) => t.id === id);

/** the colour a design shows in the collection: even places light, odd places dark (when the design has one), so the grid reads as a mix */
export const mixedColor = (t: Theme, i: number) => (i % 2 ? t.colors.find((c) => c.dark) : t.colors.find((c) => !c.dark))?.id ?? t.colors[0].id;

/** a theme's colour option by id (falls back to its default) */
export const colorOf = (t: Theme, id?: string | null) => t.colors.find((c) => c.id === id) ?? t.colors[0];

/** "#rrggbb" of a palette entry, for swatches */
export const hex = (rgb: string) => "#" + rgb.split(" ").map((n) => Number(n).toString(16).padStart(2, "0")).join("");

/** CSS variables for one colour option, applied on the invitation's root element. */
export function themeVars(c: ThemeColor): Record<string, string> {
  const p = c.palette;
  return {
    "--c-maroon-light": p.primaryLight,
    "--c-maroon": p.primary,
    "--c-maroon-deep": p.primaryDeep,
    "--c-gold-light": p.accentLight,
    "--c-gold": p.accent,
    "--c-gold-deep": p.accentDeep,
    "--c-ivory": p.ivory,
    "--c-ivory-deep": p.ivoryDeep,
    "--c-champagne": p.champagne,
    "--c-sand": p.sand,
    "--c-paper": p.paper,
    "--c-wash": p.wash,
    "--c-ink": p.ink,
    "--c-ink-soft": p.inkSoft,
    "--c-on-art": p.onArt,
    "--c-on-art-fill": p.onArtFill,
  };
}

export const flowersOf = (t: Theme) => t.art.flowers ?? DEFAULT_FLOWERS;
export const petalOf = (t: Theme): ArtName => t.art.petal ?? "single_falling_rose_petal";
export const DEFAULT_CLOSING: [ArtName, ArtName, ArtName] = ["shagun_thali_with_coconut_pan", "mangal_kalash", "indian_sweets_mithai_platter"];

/** every theme × colour, for the gallery */
export const allDesigns = themes.flatMap((t) => t.colors.map((c) => ({ theme: t, color: c })));
