"use client";

import { Fragment } from "react";
import Art, { Corners, type ArtName } from "../Art";
import { Reveal, SectionHeading } from "../ui";
import { T } from "../Lang";
import Slider from "../Slider";
import { useArt, useTheme, useWedding } from "../WeddingContext";

/** the illustration for each of the three story cards, in order */
const PILLAR_ART: ArtName[] = ["mangal_kalash", "varmala_wedding_garlands", "brass_diya_ring_cushion"];

/** "With the blessings of **Late Smt. X** …" → the starred parts in the accent colour, never broken mid-name */
function Marked({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 ? (
          <span key={i} className="whitespace-nowrap text-maroon">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

export default function Story() {
  const { art } = useTheme();
  const pick = useArt();
  const w = useWedding();
  return (
    <section id="story" aria-labelledby="story-title" className="texture-buti ornate-top relative isolate overflow-hidden pb-14 pt-20 sm:pb-16 sm:pt-24">
      <Corners name={art.corner} />
      <Art name={pick("peacock_feathers")} sizes="200px" className="deco absolute -left-8 bottom-10 -z-10 hidden h-auto w-24 -rotate-12 opacity-90 lg:block" />
      <Art name={pick("peacock_feathers")} sizes="200px" className="deco absolute -right-8 bottom-10 -z-10 hidden h-auto w-24 rotate-12 -scale-x-100 opacity-90 lg:block" />

      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeading eyebrow={<T en="Our Wedding Story" hi="हमारी विवाह कथा" />} title={<T en="A New Beginning" hi="एक नई शुरुआत" />} />

        <Reveal className="-mt-4 mx-auto max-w-2xl text-balance text-center font-serif text-lg leading-relaxed text-ink-soft sm:-mt-6 sm:text-xl">
          <h3 id="story-title" className="sr-only">
            Our wedding story
          </h3>
          <T
            block
            en={w.story.map((p, i) => (
              <p key={i} className={i ? "mt-4" : ""}>
                <Marked text={p.en} />
              </p>
            ))}
            hi={w.story.map((p, i) => (
              <p key={i} className={i ? "mt-4" : ""}>
                <Marked text={p.hi || p.en} />
              </p>
            ))}
          />
        </Reveal>

        <div className="mx-auto mt-10 max-w-4xl sm:mt-12">
          <Slider grid="sm" ariaLabel="Blessings, two families and seven steps">
            {w.pillars.map((p, i) => (
              <Reveal
                key={p.title}
                delay={i * 0.1}
                viewport={{ once: true, margin: "-40px 800px -40px 800px" }}
                className="ornate-card group flex h-full flex-col items-center px-5 py-6 text-center transition duration-500 hover:-translate-y-1"
              >
                <div className="deco flex h-20 items-center justify-center">
                  <Art name={(art.pillars ?? PILLAR_ART)[i % 3]} sizes="160px" className="h-auto max-h-20 w-auto max-w-[7.5rem] transition duration-700 group-hover:scale-105" />
                </div>
                <h4 className="mt-3 text-maroon">
                  <T en={<span className="font-script text-3xl">{p.title}</span>} hi={<span className="font-deva text-xl">{p.hindi}</span>} />
                </h4>
                <p className="mt-2 text-balance font-serif text-base leading-snug text-ink-soft">
                  <T en={p.text} hi={p.textHi} />
                </p>
              </Reveal>
            ))}
          </Slider>
        </div>
      </div>
    </section>
  );
}
