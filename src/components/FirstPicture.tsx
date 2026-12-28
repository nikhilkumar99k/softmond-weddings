"use client";

import type { ImgHTMLAttributes } from "react";
import { PHONE } from "@/lib/firstPicture";
import { useDemo } from "./WeddingContext";

/**
 * The large picture on an invitation's first screen, asked for before the decorations around it. On a phone the demos use
 * the lighter copy in public/phone, because most of their visitors come from an ad on mobile data; the demo page also
 * preloads it. A couple's own invitation always shows the full picture.
 */
export default function FirstPicture({ src, wide, ...img }: { src: string; /** a different picture for screens wider than tall */ wide?: string } & Omit<ImgHTMLAttributes<HTMLImageElement>, "src">) {
  const demo = useDemo();
  return (
    <picture className="contents">
      {wide && <source media="(min-aspect-ratio: 1/1)" srcSet={wide} />}
      {demo && <source media={PHONE} srcSet={`/phone${src}`} />}
      {/* a plain img: next/image cannot pick a picture by screen shape */}
      <img src={src} alt="" fetchPriority="high" draggable={false} {...img} />
    </picture>
  );
}
