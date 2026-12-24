import Image from "next/image";

/** Pieces cut from the design sheets, and the full scenes (public/worlds): width, height */
export const SPRITES = {
  "cherry": [941, 1672],
  "forest-arch": [587, 489],
  "forest-branch": [466, 686],
  "forest-butterfly": [157, 102],
  "forest-butterfly2": [106, 82],
  "forest-deer": [381, 285],
  "forest-mushrooms": [381, 317],
  "forest-vine": [1075, 667],
  "forest": [941, 1672],
  "ivory-arch": [416, 329],
  "ivory-chandelier": [394, 349],
  "ivory-divider": [392, 67],
  "ivory-elephants": [315, 183],
  "ivory-palace": [580, 228],
  "ivory-peacocks": [503, 238],
  "ivory-swans": [415, 259],
  "ivory": [1024, 1536],
  "mandir-bell": [206, 442],
  "mandir-divider": [844, 192],
  "mandir-diya": [280, 263],
  "mandir-kalash": [383, 446],
  "mandir-temple": [776, 778],
  "mandir-toran": [503, 247],
  "midnight": [941, 1672],
  "raj-divider": [702, 223],
  "raj-elephant": [485, 565],
  "raj-gate": [574, 596],
  "raj-jharokha": [393, 607],
  "raj-lantern": [170, 393],
  "raj": [1163, 1352],
  "ram-garland": [480, 268],
  "ram-temple": [593, 426],
  "ruby-bouquet": [410, 363],
  "ruby-candles": [428, 236],
  "ruby-crystal": [135, 372],
  "ruby-divider": [598, 147],
  "ruby-ringbox": [454, 358],
  "ruby": [941, 1672],
} as const;
export type SpriteName = keyof typeof SPRITES;

/** One painted piece. Decoration unless it is given an `alt`. */
export default function Sprite({ name, alt = "", className = "", style, priority = false }: { name: SpriteName; alt?: string; className?: string; style?: React.CSSProperties; priority?: boolean }) {
  const [w, h] = SPRITES[name];
  return <Image src={`/worlds/${name}.webp`} width={w} height={h} alt={alt} aria-hidden={alt ? undefined : true} priority={priority} unoptimized draggable={false} className={`select-none ${className}`} style={style} />;
}
