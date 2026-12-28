import Image from "next/image";

/** Pictures of the film and painting designs (public/scene); sources and how they were made: wip/curtain-theme/README.md */
export const SIZES = {
  "dance-dip": [1199, 1312], "dance-above": [1086, 1448],
  shiv: [940, 1672], krishna: [950, 1656], mandir: [941, 1672], ram: [941, 1672],
  "shiv-5": [543, 466], "shiv-6": [522, 473], "shiv-7": [596, 563], "shiv-8": [514, 486],
  "krishna-5": [545, 485], "krishna-6": [539, 483], "krishna-7": [656, 571], "krishna-8": [533, 489],
  "mandir-5": [538, 510], "mandir-6": [518, 478], "mandir-7": [634, 571], "mandir-8": [530, 481],
  "ram-5": [551, 516], "ram-6": [540, 497], "ram-7": [638, 585], "ram-8": [543, 494],
} as const;
export type SceneArt = keyof typeof SIZES;

export default function SceneImage({ name, alt, className = "", priority = false }: { name: SceneArt; alt: string; className?: string; priority?: boolean }) {
  const [w, h] = SIZES[name];
  return <Image src={`/scene/${name}.webp`} width={w} height={h} alt={alt} priority={priority} unoptimized draggable={false} className={`select-none ${className}`} />;
}
