"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, type CSSProperties } from "react";
import { ChevronDown, Navigation } from "lucide-react";
import { isLatin, mainEventOf, names, splitPair, venueOf } from "@/lib/format";
import { useDemo, useGuest, useTheme, useWedding } from "../WeddingContext";
import Art, { GoldDivider, artRatio, type ArtName } from "../Art";
import { T } from "../Lang";
import { Mandala } from "../Ornaments";

const ease = [0.22, 1, 0.36, 1] as const;

const rise = (delay: number, y = 16) => ({
  initial: { opacity: 0, y },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease },
});
/** demos: the names and the date are simply there, in the page's first paint */
const still: typeof rise = () => ({ initial: false as never, animate: { opacity: 1, y: 0 }, transition: { duration: 0, delay: 0, ease } });

export default function Hero() {
  const w = useWedding();
  const { couple, family, invocation } = w;
  const main = mainEventOf(w);
  const mainVenue = venueOf(w, main.venue);
  const [first, second] = names(w);
  const { art } = useTheme();
  const frame = art.frame;
  const guest = useGuest();
  const demo = useDemo();
  const fade = demo ? still : rise;
  // demos on phones: the names and the date come before the longer blessings, so they are on the first screen
  const shloka = invocation && (
    <p className={`mt-1 ${isLatin(invocation.title) ? "font-display text-[0.7rem] uppercase tracking-[0.2em]" : "font-deva text-[0.95rem]"} leading-relaxed text-ink-soft lg:text-base`}>
      {invocation.shloka.map((l, i) => (
        <span key={i} className="block">
          {l}
        </span>
      ))}
    </p>
  );
  const blessings = family.grandparents ? (
    <>
      <p className="mt-3 font-serif text-lg italic text-ink-soft">
        <T en="With the blessings of" hi="पूज्य आशीर्वाद" />
      </p>
      <p className="font-serif text-lg leading-snug text-maroon lg:text-xl">
        <T
          en={<>{splitPair(family.grandparents)[0]}<br />{splitPair(family.grandparents)[1]}</>}
          hi={<>{splitPair(family.grandparentsHi || family.grandparents)[0]}<br />{splitPair(family.grandparentsHi || family.grandparents)[1]}</>}
        />
      </p>
    </>
  ) : (
    <p className="mt-3 max-w-xs text-balance font-serif text-lg italic text-ink-soft">
      <T en="With the blessings of our families, we invite you to celebrate with us" hi="परिवार के आशीर्वाद सहित, आप सादर आमंत्रित हैं" />
    </p>
  );
  // a toran across the top pushes the content down by exactly its own height, so it never covers the text
  const toran = art.toran ? (art.toran === "royal_peacock_pair_scroll" ? { w: "min(64vw, 380px)", r: artRatio(art.toran) } : { w: "min(110vw, 900px)", r: artRatio(art.toran) }) : null;
  // gentle depth while scrolling: each layer drifts at its own pace
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const yArch = useTransform(scrollYProgress, [0, 1], [0, 70]);
  // names sit right under a picture frame — a gentler drift so they never slide into "Save the date"
  const ySoft = useTransform(scrollYProgress, [0, 1], [0, 24]);
  const yHang = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const yBloom = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const spin = useTransform(scrollYProgress, [0, 1], [0, 40]);

  return (
    <section ref={ref} id="home" className={`texture-buti relative isolate overflow-hidden pb-32 pt-24 sm:pb-40 sm:pt-28 xl:flex xl:min-h-[100svh] xl:items-center xl:pb-24 ${demo ? "demo-hero" : ""}`} style={toran ? (demo ? ({ "--toran-w": toran.w, "--toran-r": toran.r } as CSSProperties) : { paddingTop: `calc(4rem + ${toran.w} * ${toran.r})` }) : undefined} data-toran={demo && art.toran ? (art.toran === "royal_peacock_pair_scroll" ? "narrow" : art.toran.startsWith("festoon") ? "lights" : "wide") : undefined}>
      {/* warm golden glow behind the arch */}
      <div
        aria-hidden="true"
        className="deco pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(42% 55% at 50% 52%, rgb(var(--c-gold) / 0.4), rgb(var(--c-gold) / 0.1) 55%, transparent 75%)",
        }}
      />
      {/* large gold mandala turning slowly behind the arch */}
      <div aria-hidden="true" className="deco pointer-events-none absolute left-1/2 top-[54%] -z-10 h-[min(150vw,920px)] w-[min(150vw,920px)] -translate-x-1/2 -translate-y-1/2">
        <motion.div className="h-full w-full" style={{ rotate: spin }}>
          <Mandala className="h-full w-full animate-spin-slow text-gold/[0.13]" />
        </motion.div>
      </div>
      {/* the theme's hangings at the top corners (kaleere, mogra curtains…) */}
      {art.hang && (
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ y: yHang }}>
          <Art name={art.hang} priority sizes="200px" className="absolute left-0 top-14 h-auto w-12 origin-top animate-sway sm:left-3 sm:top-16 sm:w-20 lg:left-8 lg:w-28" />
          <Art name={art.hang} priority sizes="200px" className="absolute right-0 top-14 h-auto w-12 origin-top -scale-x-100 animate-sway [animation-delay:-2.5s] sm:right-3 sm:top-16 sm:w-20 lg:right-8 lg:w-28" />
        </motion.div>
      )}
      {/* or a toran across the top */}
      {art.toran && (
        <motion.div aria-hidden="true" className="hero-toran pointer-events-none absolute inset-x-0 top-14 -z-10 flex justify-center sm:top-16" style={{ y: yHang }}>
          <div className="shrink-0" style={{ width: demo ? "var(--toran-w)" : toran?.w }}>
            <Art name={art.toran} priority sizes="(min-width: 1024px) 900px, 110vw" className="h-auto w-full opacity-95" />
          </div>
        </motion.div>
      )}

      {/* the theme's pieces at the bottom corners */}
      {art.feet && (
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ y: yBloom }}>
          <Art name={art.feet[0]} sizes="300px" className="absolute -bottom-4 -left-6 h-auto w-28 sm:w-44 lg:w-52" />
          <Art name={art.feet[1]} sizes="300px" className={`absolute -bottom-6 -right-8 h-auto w-28 sm:w-44 lg:w-52 ${art.feet[0] === art.feet[1] ? "-scale-x-100" : ""}`} />
        </motion.div>
      )}

      {frame.kind === "type" ? (
        /* Minimal: one quiet card — thin frame, corner brackets, nothing but words */
        <motion.div className="relative mx-4 w-full max-w-xl" style={{ y: yArch }} initial={demo ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.2, ease }}>
          <div className="hero-card relative mx-auto border border-gold/40 bg-ivory/70 px-6 py-14 text-center sm:px-14 sm:py-16">
            {(["left-2 top-2 border-l border-t", "right-2 top-2 border-r border-t", "bottom-2 left-2 border-b border-l", "bottom-2 right-2 border-b border-r"] as const).map((c) => (
              <span key={c} aria-hidden="true" className={`absolute h-6 w-6 border-gold ${c}`} />
            ))}
            {invocation && <p className={`mb-6 ${isLatin(invocation.title) ? "font-serif italic" : "font-deva"} text-lg text-maroon`}>{invocation.title}</p>}
            <p className="font-display text-[0.65rem] uppercase tracking-[0.4em] text-ink-soft">
              <T en="Together with their families" hi="अपने परिवारों के साथ" />
            </p>
            <div className="mx-auto my-8 h-px w-12 bg-gold" aria-hidden="true" />
            <h1 className="font-serif font-normal leading-[1.08] tracking-wide text-ink">
              <motion.span className="block text-[clamp(3rem,13vw,4.8rem)]" {...fade(0.5, 14)}>
                <T en={first.en} hi={first.hi} />
              </motion.span>
              <motion.span className="my-1 block text-2xl italic text-gold-deep" {...fade(0.7, 0)}>
                &amp;
              </motion.span>
              <motion.span className="block text-[clamp(3rem,13vw,4.8rem)]" {...fade(0.9, 14)}>
                <T en={second.en} hi={second.hi} />
              </motion.span>
            </h1>
            <p className="mt-8 font-display text-[0.65rem] uppercase tracking-[0.35em] text-ink-soft">
              <T en="Request the pleasure of your company" hi="आपकी गरिमामयी उपस्थिति के अभिलाषी" />
            </p>
            {/* the date in a bracketed box */}
            <div className="relative mx-auto mt-7 inline-block px-7 py-3">
              <span aria-hidden="true" className="absolute left-0 top-0 h-3 w-3 border-l border-t border-gold" />
              <span aria-hidden="true" className="absolute right-0 top-0 h-3 w-3 border-r border-t border-gold" />
              <span aria-hidden="true" className="absolute bottom-0 left-0 h-3 w-3 border-b border-l border-gold" />
              <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 border-b border-r border-gold" />
              <p className="font-display text-xs uppercase tracking-[0.25em] text-ink">
                <T en={`${main.day} · ${main.dateLabel} · ${main.time.replace(" onwards", "")}`} hi={`${main.dayHi} · ${main.dateLabelHi} · ${main.timeHi.replace(" से", "")}`} />
              </p>
            </div>
            <p className="mt-5 font-serif text-lg text-ink-soft">
              <T en={`${mainVenue.name} · ${w.city}`} hi={`${mainVenue.nameHi} · ${w.cityHi}`} />
            </p>
            {guest && (
              <p className="mt-6 font-serif text-lg italic text-ink-soft">
                <T en={<>Dear <span className="text-ink">{guest}</span>, your presence would mean the world to us</>} hi={<>प्रिय <span className="text-ink">{guest}</span>, आपकी उपस्थिति हमारे लिए अनमोल है</>} />
              </p>
            )}
            <a href="#venue" className="mt-9 inline-block border-b border-ink/40 pb-1 font-display text-[0.68rem] uppercase tracking-[0.3em] text-ink hover:border-ink">
              <T en="Directions" hi="रास्ता देखें" />
            </a>
          </div>
        </motion.div>
      ) : (
      <div className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-8 px-4 text-center sm:px-6 xl:max-w-7xl xl:grid-cols-[1fr_auto_1fr] xl:gap-10">
        {/* left — invocation & blessings */}
        <motion.div {...fade(0.1)} className="flex flex-col items-center">
          {invocation && (
            <>
              {invocation.art !== null && <Art name={(invocation.art ?? "golden_ganesha_motif") as ArtName} priority sizes="96px" className={`hero-sign h-16 w-auto lg:h-20 ${demo ? "max-xl:h-11" : ""}`} />}
              <p className={`mt-3 ${isLatin(invocation.title) ? "font-serif italic" : "font-deva"} text-lg text-maroon lg:text-xl ${demo ? "max-xl:mt-1" : ""}`}>{invocation.title}</p>
              {demo ? (
                <div className="flex flex-col items-center max-xl:hidden">
                  {shloka}
                  <GoldDivider className="mt-4 w-40" />
                </div>
              ) : (
                <>
                  {shloka}
                  <GoldDivider className="mt-4 w-40" />
                </>
              )}
            </>
          )}
          {demo ? <div className="flex flex-col items-center max-xl:hidden">{blessings}</div> : blessings}
        </motion.div>

        {/* centre — names in the floral crest plaque */}
        <div className="flex flex-col items-center">
          <motion.p {...fade(0.3)} className="hero-tagline eyebrow">
            <T en={couple.tagline} hi={couple.taglineHi} />
          </motion.p>
          {frame.kind === "inside" ? (
            /* names inside the theme's frame (plaque, rangoli, jharokha, arch, card border) */
            <motion.div
              className={`hero-frame relative mt-3 ${frame.shape === "tall" ? "is-tall" : ""} ${
                frame.shape === "wide"
                  ? "w-[min(128vw,640px)] xl:-mx-10 xl:w-[680px]" // wider than a phone on purpose: the leaf trails run off the edges like a garland
                  : frame.shape === "square"
                    ? "w-[min(96vw,480px)] xl:w-[460px]"
                    : "w-[min(86vw,420px)] xl:w-[400px]"
              }`}
              style={{ y: yArch, aspectRatio: frame.ratio, ["--frame-r" as string]: frame.ratio }}
              initial={demo ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.35, ease }}
            >
              <Art name={frame.art} priority sizes="(min-width: 1280px) 680px, (min-width: 500px) 640px, 128vw" className="absolute inset-0 h-full w-full" />
              {(() => {
                const [l, t, bw, bh] = frame.box;
                const pos = { left: `${l}%`, top: `${t}%`, width: `${bw}%`, height: `${bh}%` };
                return (
                  <>
                    {/* the opening: a soft glow at its rim, filled with cream where the art behind is busy */}
                    <div
                      className={`absolute ${frame.round ? "rounded-[50%]" : "rounded-t-[45%] rounded-b-md"} ${frame.fill ? (art.onArt ? "bg-[rgb(var(--c-on-art-fill))]" : "bg-ivory/95") : ""} shadow-[inset_0_0_18px_rgb(var(--c-gold)/0.35)]`}
                      style={pos}
                    />
                    <div className="absolute flex flex-col items-center justify-center [container-type:inline-size]" style={pos}>
                      <h1 className={`font-script ${frame.onDark ? "text-[#F2DDA6]" : art.onArt ? "text-[rgb(var(--c-on-art))]" : "text-maroon"}`}>
                        <motion.span className="block text-5xl leading-[1.05]" style={{ fontSize: `calc(${frame.nameCqw}cqw * var(--name-k, 1))` }} {...fade(0.6, 20)}>
                          <T en={first.en} hi={first.hi} />
                        </motion.span>
                        <motion.span className={`block font-serif text-lg italic leading-tight ${frame.onDark ? "text-[#D9BE88]" : "text-gold-deep"}`} style={{ fontSize: `calc(${frame.nameCqw * 0.42}cqw * var(--name-k, 1))` }} {...fade(0.75, 0)}>
                          <T en="weds" hi="संग" />
                        </motion.span>
                        <motion.span className="block text-5xl leading-[1.05]" style={{ fontSize: `calc(${frame.nameCqw}cqw * var(--name-k, 1))` }} {...fade(0.9, 20)}>
                          <T en={second.en} hi={second.hi} />
                        </motion.span>
                      </h1>
                    </div>
                  </>
                );
              })()}
            </motion.div>
          ) : (
            /* a picture above the names (temple) */
            <motion.div
              className="hero-picture relative mt-3 flex w-[min(100vw,600px)] flex-col items-center [container-type:inline-size] xl:w-[560px]"
              style={{ y: ySoft }}
              initial={demo ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.35, ease }}
            >
              <Art name={frame.art} priority sizes="600px" className={`h-auto w-[92%] ${frame.photo ? "is-photo" : ""} ${frame.photo ? "rounded-[1.5rem] border border-gold/40 shadow-card" : ""}`} />
              <h1 className="mt-1 pb-3 font-script leading-[1.15] text-maroon">
                <motion.span className="block [font-size:13cqw]" {...fade(0.6, 20)}>
                  <T en={first.en} hi={first.hi} />
                </motion.span>
                <motion.span className="block py-0.5 font-serif italic text-gold-deep [font-size:5cqw]" {...fade(0.75, 0)}>
                  <T en="weds" hi="संग" />
                </motion.span>
                <motion.span className="block [font-size:13cqw]" {...fade(0.9, 20)}>
                  <T en={second.en} hi={second.hi} />
                </motion.span>
              </h1>
            </motion.div>
          )}
        </div>

        {/* right — date & actions */}
        <motion.div {...fade(1.05)} className="flex flex-col items-center">
          <p className="hero-save eyebrow">
            <T en="Save the date" hi="शुभ तिथि" />
          </p>
          <div className="hero-date">
            <p className="mt-2 font-script text-4xl text-maroon lg:text-5xl">
              <T en={main.day} hi={main.dayHi} />
            </p>
            <p className="mt-1 font-display text-xl font-light tracking-[0.18em] text-ink lg:text-2xl">
              <T en={main.dateLabel.toUpperCase()} hi={main.dateLabelHi} />
            </p>
          </div>
          <p className="mt-2 max-w-[17rem] text-balance font-serif text-lg leading-snug text-maroon lg:text-xl">
            <T en={mainVenue.name} hi={mainVenue.nameHi} />
          </p>
          <p className="mt-1 font-serif text-lg italic text-ink-soft">
            <T en={`${main.time} · ${w.city}`} hi={`${main.timeHi} · ${w.cityHi}`} />
          </p>
          <GoldDivider className="mt-4 w-40" />
          <div className="mt-5 flex w-full max-w-[17rem] flex-col items-stretch gap-3">
            {/* takes guests straight to the venue section (opens on the main ceremony's venue) */}
            <a href="#venue" className="btn-primary">
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <T en="Directions" hi="रास्ता देखें" />
            </a>
          </div>
          {demo && (
            <div className="mt-8 flex flex-col items-center xl:hidden">
              {shloka}
              {blessings}
            </div>
          )}
        </motion.div>
      </div>
      )}

      <a href="#countdown" aria-label="Scroll to countdown" className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 animate-bounce text-gold-deep xl:block">
        <ChevronDown className="h-6 w-6" />
      </a>
    </section>
  );
}
