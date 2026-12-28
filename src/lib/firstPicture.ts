import { WORLDS } from "@/components/world/worlds";
import type { Theme } from "./themes";

/** screens that get the lighter picture in public/phone (made by scripts/phone-pictures.mjs) */
export const PHONE = "(max-width: 640px) and (max-aspect-ratio: 1/1)";

/** the large picture on a design's first screen, or null for the designs that open with words alone */
export function firstPicture(t: Theme) {
  const { frame, scene, world } = t.art;
  if (world) {
    const painted = WORLDS[world].scene;
    return painted ? `/worlds/${painted.art}.webp` : null;
  }
  if (scene) return scene.kind === "painting" ? `/scene/${scene.art}.webp` : null;
  return frame.kind === "type" ? null : `/art/${frame.art}.webp`;
}
