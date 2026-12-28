"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { isLatin, mainEventOf, names, venueOf } from "@/lib/format";
import type { SceneSpec } from "@/lib/themes";
import { useGuest, useTheme, useWedding } from "../WeddingContext";
import FirstPicture from "../FirstPicture";
import { T } from "../Lang";
import { SIZES } from "./SceneImage";
import { useOpened } from "./useOpened";

/** The couple's names, written from left to right once the curtains part. */
export function Names({ film = false }: { film?: boolean }) {
  const [a, b] = names(useWedding());
  const on = useOpened() ? "is-on" : "";
  return (
    <h1 className={`scene-names font-script ${film ? "sm:flex sm:flex-wrap sm:items-baseline sm:justify-center sm:gap-x-5" : "flex flex-wrap items-baseline justify-center gap-x-1 lg:block"}`}>
      <span data-write className={`scene-write block ${on}`} style={{ transitionDelay: "var(--reveal, 1.1s)" }}>
        <T en={a.en} hi={a.hi} />
      </span>
      <span data-write className={`scene-write scene-and block font-serif italic ${on}`} style={{ transitionDelay: "calc(var(--reveal, 1.1s) + .9s)" }}>
        <T en="and" hi="और" />
      </span>
      <span data-write className={`scene-write block ${on}`} style={{ transitionDelay: "calc(var(--reveal, 1.1s) + 1.2s)" }}>
        <T en={b.en} hi={b.hi} />
      </span>
    </h1>
  );
}

export function When() {
  const w = useWedding();
  const main = mainEventOf(w);
  const v = venueOf(w, main.venue);
  return (
    <>
      <p className="font-display text-lg text-ink sm:text-xl">
        <T en={`${main.day}, ${main.dateLabel}`} hi={`${main.dayHi}, ${main.dateLabelHi}`} />
      </p>
      <p className="mt-1 text-balance font-serif text-lg leading-snug text-ink-soft">
        <T en={`${v.name}, ${w.city}`} hi={`${v.nameHi}, ${w.cityHi}`} />
      </p>
    </>
  );
}

/** First Dance: one silent looping film, names in the dark above the couple, the date below their stage. */
function FilmHero() {
  const w = useWedding();
  const guest = useGuest();
  const reduce = useReducedMotion();
  const opened = useOpened();
  const video = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (reduce) return setSrc(null);
    const wide = window.matchMedia("(min-aspect-ratio: 1/1)");
    const pick = () => setSrc(wide.matches ? "/scene/dance-wide.mp4" : "/scene/dance.mp4");
    pick();
    wide.addEventListener("change", pick);
    return () => wide.removeEventListener("change", pick);
  }, [reduce]);
  // the tap that opens the curtains also starts the film where a phone's battery saver blocked autoplay
  useEffect(() => {
    if (opened) video.current?.play().catch(() => {});
  }, [opened, src]);
  // rest while the guest reads further down
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  const cover = "scene-tint absolute inset-0 h-full w-full object-cover";
  return (
    <section id="home" aria-label="Invitation" className="relative isolate flex min-h-[max(36rem,calc(100svh-var(--demo-bar,0px)-var(--demo-foot,0px)))] flex-col items-center justify-between overflow-hidden bg-black px-5 pb-24 pt-24 text-center sm:pb-20">
      <picture className="absolute inset-0 -z-20">
        <source media="(min-aspect-ratio: 1/1)" srcSet="/scene/dance-wide.webp" />
        {/* a plain img: next/image cannot pick a poster by screen shape */}
        <img src="/scene/dance.webp" alt="A couple dancing in a beam of light" className={cover} />
      </picture>
      {src && <video key={src} ref={video} src={src} autoPlay muted loop playsInline preload="auto" aria-hidden="true" className={`${cover} -z-20`} />}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgb(var(--c-paper)/.72),rgb(var(--c-paper)/.15)_40%,transparent_60%,rgb(var(--c-paper)/.8)_92%,rgb(var(--c-paper)))]" />
      <div>
        {w.invocation && <p className={`${isLatin(w.invocation.title) ? "font-serif italic" : "font-deva"} mb-2 text-base text-ink-soft`}>{w.invocation.title}</p>}
        <Names film />
      </div>
      <div className="max-w-md">
        <p className="mb-3 text-balance font-serif text-lg italic leading-snug text-ink">
          {guest ? <T en={`Dear ${guest}, come and celebrate with us`} hi={`प्रिय ${guest}, हमारी ख़ुशी में शामिल होइए`} /> : <T en="Come and celebrate with us" hi="हमारी ख़ुशी में शामिल होइए" />}
        </p>
        <When />
      </div>
    </section>
  );
}

/** Devotional designs: the whole painting, uncropped, with living lamps; the names rise from its water (or carpet). */
function PaintingHero({ scene }: { scene: Extract<SceneSpec, { kind: "painting" }> }) {
  const w = useWedding();
  const guest = useGuest();
  return (
    <section id="home" aria-label="Invitation" className="scene-painting relative isolate overflow-hidden lg:grid lg:min-h-[calc(100svh-var(--demo-bar,0px)-var(--demo-foot,0px))] lg:grid-cols-[auto_1fr] lg:items-stretch" style={{ "--rise": `${scene.rise}%`, "--rise-n": scene.rise / 100, "--picture": `url(/scene/${scene.art}.webp)` } as React.CSSProperties}>
      <div className="scene-canvas relative mx-auto lg:mx-0">
        <FirstPicture src={`/scene/${scene.art}.webp`} width={SIZES[scene.art][0]} height={SIZES[scene.art][1]} alt={scene.alt} className="scene-picture block h-auto w-full select-none lg:h-full lg:w-auto lg:max-w-none" />
        {scene.mist && (
          <div aria-hidden="true" className="absolute inset-x-0 top-[24%] h-[26%] overflow-hidden">
            <span className="scene-mist" />
            <span className="scene-mist scene-mist-b" />
          </div>
        )}
        {scene.lamps.map(([x, y, s], i) => (
          <span key={i} aria-hidden="true" className="scene-lamp" style={{ left: `${x}%`, top: `${y}%`, width: `${s}%`, animationDelay: `${-(i * 0.73) % 3}s`, animationDuration: `${2.3 + ((i * 7) % 5) * 0.35}s` }} />
        ))}
      </div>
      <div className="scene-words relative flex flex-col items-center px-4 pb-16 text-center lg:justify-center lg:px-12 lg:pb-20 lg:pt-24">
        {w.invocation && <p className={`${isLatin(w.invocation.title) ? "font-serif italic" : "font-deva"} text-xl text-maroon`}>{w.invocation.title}</p>}
        <Names />
        <p className="scene-invite mt-3 max-w-sm text-balance lg:mt-7 font-serif text-lg italic leading-snug text-ink">
          {guest ? <T en={`Dear ${guest}, together with our families we invite you to our wedding`} hi={`प्रिय ${guest}, परिवार सहित आप हमारे विवाह में सादर आमंत्रित हैं`} /> : <T en="Together with our families, we invite you to our wedding" hi="परिवार सहित आप हमारे विवाह में सादर आमंत्रित हैं" />}
        </p>
        <div className="scene-when mt-5">
          <When />
        </div>
        <a href="#venue" className="btn-primary mt-7">
          <T en="Directions" hi="रास्ता देखें" />
        </a>
      </div>
    </section>
  );
}

export default function SceneHero() {
  const scene = useTheme().art.scene!;
  return scene.kind === "film" ? <FilmHero /> : <PaintingHero scene={scene} />;
}
