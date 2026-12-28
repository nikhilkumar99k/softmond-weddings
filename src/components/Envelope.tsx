"use client";

import { flowersOf } from "@/lib/themes";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { DoorOpen } from "lucide-react";
import { dotDate, isLatin, mainEventOf, names } from "@/lib/format";
import { useDemo, useGuest, useTheme, useWedding } from "./WeddingContext";
import { useMusic } from "./MusicProvider";
import Art, { GoldDivider, type ArtName } from "./Art";
import { LangToggle, T } from "./Lang";
import { celebrate } from "./Celebration";
import { Mandala } from "./Ornaments";
import CurtainOpening from "./CurtainOpening";
import SpotlightOpening from "./stage/SpotlightOpening";
import SceneOpening from "./scene/SceneOpening";
import WorldOpening from "./world/Openings";
import { WORLDS } from "./world/worlds";

/**
 * Opening experience: the royal palace gate (velvet curtains for Rose Velvet: CurtainOpening.tsx).
 * The two carved doors swing open (transform/opacity only → smooth on phones), we glide
 * through the doorway towards the couple's names, then the overlay fades into the site.
 * Door geometry (as % of the 672×900 gate art): doorway x 20.09%–79.91%, y 25%–94.56%.
 */

type Stage = "loading" | "closed" | "opening" | "done";
const EASE = [0.65, 0, 0.35, 1] as const;
/** the doors open by themselves after this long on screen */
const AUTO_OPEN_MS = 10000;
/** on demos the visitor asked to see the animation: the closed doors only pause this long before they open */
const DEMO_OPEN_MS = 2200;
/** after the doors open, wait this long for the guest to scroll before nudging */
const NUDGE_AFTER_MS = 5000;

/** Scroll the page from → to with an ease, frame by frame; stops early (false) if `cancelled()` turns true. */
function glide(from: number, to: number, ms: number, cancelled: () => boolean) {
  return new Promise<boolean>((resolve) => {
    const t0 = performance.now();
    const step = (now: number) => {
      if (cancelled()) return resolve(false);
      const p = Math.min(1, (now - t0) / ms);
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      window.scrollTo(0, Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(step);
      else resolve(true);
    };
    requestAnimationFrame(step);
  });
}
const DOOR = { left: "20.09%", top: "25%", width: "29.91%", height: "69.56%" };

/** the blessing's picture (Ganesha by default), or — with no picture or no blessing — the theme's own flower */
function blessingArt(inv: { art?: string | null } | null, flower: ArtName): ArtName {
  if (!inv || inv.art === null) return flower;
  return (inv.art ?? "golden_ganesha_motif") as ArtName;
}

/**
 * On demos the order bar takes the foot of the screen. Every opening is drawn for the whole screen, so there it is made
 * a little smaller, all of it together, to fit above the bar: "Open the doors" is never covered. Couples' pages: as is.
 */
function FitAboveBar({ children }: { children: ReactNode }) {
  const demo = useDemo();
  const [s, setS] = useState(1);
  useLayoutEffect(() => {
    if (!demo) return;
    const fit = () => {
      const foot = document.querySelector<HTMLElement>("[data-demo-foot]")?.offsetHeight ?? 0;
      const bar = document.querySelector<HTMLElement>("[data-demo-bar]")?.offsetHeight ?? 0;
      const whole = window.innerHeight - bar;
      setS(whole > foot ? (whole - foot) / whole : 1);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [demo]);
  if (!demo) return <>{children}</>;
  return (
    <div className="absolute left-1/2 top-0 origin-top" style={{ width: `${100 / s}%`, height: `${100 / s}%`, transform: `translateX(-50%) scale(${s})` }}>
      {children}
    </div>
  );
}

export default function Envelope() {
  const theme = useTheme();
  const { art } = theme;
  const guest = useGuest();
  const style = art.layout.opening;
  // openings that bring their own scene: no corner art, no golden glow
  // openings that lie over the page itself: curtains over a scene, and the eight worlds
  const over = style === "scene" || style === "world";
  const bare = style === "minimal" || style === "curtain" || style === "spotlight" || over;
  const demo = useDemo();
  const w = useWedding();
  const [first, second] = names(w);
  // demos show the invitation straight away: the opening waits in its own section further down (OpeningShowcase)
  const [stage, setStage] = useState<Stage>(demo ? "done" : "loading");
  // increases on every "Seal & Replay" so the gate remounts with closed doors and a fresh seal stamp
  const [round, setRound] = useState(0);
  const { start, playing, toggle } = useMusic();
  const music = useRef({ playing, toggle });
  music.current = { playing, toggle };
  // set once the doors have been opened in this visit (by a tap or by the timer)
  const opened = useRef(false);
  const nudged = useRef(false);
  // First Dance: no opening by itself while the guest is being asked for, or using, the microphone
  const held = useRef(false);

  // "Seal & Replay Invitation" from the end of the page (and, on demos, "Opening animation dekhein")
  useEffect(() => {
    const replay = () => {
      // from here on the names are written in again as it opens (globals.css shows them at once on a fresh demo)
      document.documentElement.dataset.replayed = "";
      if (music.current.playing) music.current.toggle(); // let the song rest until the doors open again
      delete document.documentElement.dataset.skip;
      window.scrollTo({ top: 0 });
      setRound((r) => r + 1);
      setStage("closed");
    };
    window.addEventListener("replay-invite", replay);
    return () => window.removeEventListener("replay-invite", replay);
  }, []);

  useEffect(() => {
    if (demo) {
      // the home page's phone plays the demo with its opening, as a guest would see it
      if (document.documentElement.dataset.framed !== undefined) setStage("closed");
      return;
    }
    // "?skip" in the link goes straight to the website (useful when re-sharing)
    if (new URLSearchParams(window.location.search).has("skip")) {
      setStage("done");
      return;
    }
    const t = setTimeout(() => setStage((s) => (s === "loading" ? "closed" : s)), 1200);
    return () => clearTimeout(t);
  }, [demo]);

  useEffect(() => {
    document.documentElement.style.overflow = stage === "done" ? "" : "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [stage]);

  const open = () => {
    // the scene designs have no loader: their curtains can be opened from the first moment
    if (stage !== "closed" && !(over && stage === "loading")) return;
    opened.current = true;
    start(); // if the browser blocks sound (doors opened by the timer), it starts on the guest's first tap
    setStage("opening");
    window.dispatchEvent(new Event("invite-opening"));
    window.scrollTo({ top: 0 });
    // as the doors part (or the curtains, or the card lifts), flowers shower down to welcome the guest — the minimal theme stays quiet
    // (the modern spotlight opening stays quiet too: its glitter and the spotlight are the welcome)
    if (style !== "minimal" && style !== "spotlight" && style !== "world" && (style !== "scene" || art.scene?.kind === "painting")) setTimeout(() => celebrate({ mode: "shower" }), style === "gate" ? 700 : style === "curtain" ? 900 : 350);
    setTimeout(() => setStage("done"), style === "world" ? WORLDS[art.world!].openMs : style === "gate" ? 3200 : style === "curtain" ? 3300 : style === "spotlight" ? 4300 : style === "card" ? 1500 : style === "scene" ? (art.scene?.kind === "film" ? 2900 : 2650) : 1700);
  };

  const openRef = useRef(open);
  openRef.current = open;

  // waiting guests: open the doors by themselves after 10 s on screen (time in a background tab doesn't count)
  useEffect(() => {
    if (stage !== "closed") return;
    const wait = demo && document.documentElement.dataset.framed === undefined ? DEMO_OPEN_MS : AUTO_OPEN_MS;
    let shown = 0;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      if (!document.hidden && !held.current) shown += now - last;
      last = now;
      if (shown >= wait) {
        clearInterval(id);
        openRef.current();
      }
    }, 250);
    return () => clearInterval(id);
  }, [stage, round, demo]);

  // once inside, if the guest doesn't scroll, glide down a little and back so they see the page continues
  useEffect(() => {
    if (demo || stage !== "done" || !opened.current || nudged.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let touched = false;
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const onInput = () => (touched = true);
    events.forEach((t) => window.addEventListener(t, onInput, { passive: true, capture: true }));
    const done = () => events.forEach((t) => window.removeEventListener(t, onInput, true));
    const cancelled = () => touched;

    const timer = window.setTimeout(async () => {
      if (touched || window.scrollY > 8) return done();
      nudged.current = true;
      const root = document.documentElement;
      const prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto"; // we animate frame by frame ourselves
      const by = Math.round(Math.min(170, Math.max(110, window.innerHeight * 0.2)));
      if (await glide(0, by, 750, cancelled)) {
        await new Promise((r) => setTimeout(r, 450));
        if (!touched) await glide(window.scrollY, 0, 700, cancelled);
      }
      root.style.scrollBehavior = prev;
      done();
    }, NUDGE_AFTER_MS);
    return () => {
      clearTimeout(timer);
      done();
    };
  }, [stage, demo]);

  const opening = stage === "opening";

  return (
    <AnimatePresence>
      {stage !== "done" && (
        <motion.div
          key="overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Wedding invitation"
          // the scene designs' curtains open onto the page itself, so its overlay has no background of its own
          className={`fixed inset-x-0 bottom-[var(--demo-foot,0px)] top-[var(--demo-bar,0px)] z-[100] overflow-hidden ${over ? "" : "texture-jaali bg-ivory"}`}
          data-opening
          // there from the first paint (not faded in once the scripts run), so guests never glimpse the page before it opens
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
        >
          <FitAboveBar>
          {!bare && (
            <motion.div className="absolute inset-0" animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: 0.8, delay: opening ? (style === "gate" ? 0.9 : 0.2) : 0 }}>
              <Art name={art.corner} priority sizes="260px" className="absolute left-0 top-0 h-auto w-28 sm:w-44 lg:w-56" />
              <Art name={art.corner} priority sizes="260px" className="absolute right-0 top-0 h-auto w-28 -scale-x-100 sm:w-44 lg:w-56" />
              {art.feet && (
                <>
                  <Art name={art.feet[0]} sizes="240px" className="absolute -bottom-2 -left-4 h-auto w-24 sm:w-40" />
                  <Art name={art.feet[1]} sizes="240px" className="absolute -bottom-2 -right-4 h-auto w-24 -scale-x-100 sm:w-40" />
                </>
              )}
            </motion.div>
          )}

          {/* language switch, available from the very first screen */}
          <div className={`absolute right-3 top-3 z-30 transition-opacity duration-300 sm:right-6 sm:top-5 ${over && opening ? "opacity-0" : ""}`}>
            <LangToggle />
          </div>

          {/* soft golden glow behind the palace gate */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: bare ? "none" : "radial-gradient(38% 48% at 50% 50%, rgb(var(--c-gold) / 0.45), rgb(var(--c-gold) / 0.12) 60%, transparent 80%)" }}
          />
          <div className="relative flex h-full flex-col items-center justify-center px-4 py-6">
            <AnimatePresence mode="wait">
              {over ? (
                /* no loader: the curtains are there from the first moment */
                <div key={`scene-${round}`} className="absolute inset-0">
                  {style === "world" ? <WorldOpening opening={opening} onOpen={open} /> : <SceneOpening opening={opening} onOpen={open} onHold={(on) => (held.current = on)} />}
                </div>
              ) : stage === "loading" ? (
                <motion.div
                  key="loader"
                  className="flex flex-col items-center text-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <div className="relative flex h-32 w-32 items-center justify-center">
                    <Mandala className="absolute inset-0 animate-[spinSlow_8s_linear_infinite] text-gold/60" />
                    <Art name={blessingArt(w.invocation, flowersOf(theme)[0])} priority sizes="80px" className="relative h-16 w-auto" />
                  </div>
                  <p className="mt-4 font-script text-4xl text-maroon">
                    <T en={`${first.en} & ${second.en}`} hi={`${first.hi} & ${second.hi}`} />
                  </p>
                </motion.div>
              ) : style === "spotlight" ? (
                <motion.div key={`spotlight-${round}`} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
                  <SpotlightOpening opening={opening} onOpen={open} />
                </motion.div>
              ) : style === "curtain" ? (
                <motion.div key={`curtain-${round}`} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
                  <CurtainOpening opening={opening} onOpen={open} />
                </motion.div>
              ) : style === "gate" ? (
                <motion.div
                  key={`gate-${round}`}
                  className="flex w-full flex-col items-center text-center"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.div animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: 0.5 }}>
                    {w.invocation && <p className={`${isLatin(w.invocation.title) ? "font-serif italic" : "font-deva"} text-lg text-maroon`}>{w.invocation.title}</p>}
                    <p className="eyebrow mt-1">
                      <T en="You are cordially invited" hi="आप सादर आमंत्रित हैं" />
                    </p>
                    {guest && (
                      <p className="font-serif text-base italic text-ink-soft">
                        <T en={`Dear ${guest}`} hi={`प्रिय ${guest}`} />
                      </p>
                    )}
                  </motion.div>

                  {/* the palace gate */}
                  <motion.div
                    className="relative mt-2 aspect-[672/900] w-[min(84vw,44vh)] [perspective:1600px]"
                    style={{ transformOrigin: "50% 60%" }}
                    animate={opening ? { scale: 2.1, y: "6%" } : { scale: 1, y: 0 }}
                    transition={{ duration: 1.9, ease: EASE, delay: opening ? 1.0 : 0 }}
                  >
                    {/* what waits beyond the doors */}
                    <div
                      className="absolute flex flex-col items-center justify-center overflow-hidden rounded-t-[50%_34%] px-2 text-center"
                      style={{ left: DOOR.left, top: DOOR.top, width: "59.82%", height: DOOR.height, background: "radial-gradient(ellipse at 50% 45%, rgb(var(--c-ivory)) 0%, rgb(var(--c-ivory)) 55%, rgb(var(--c-champagne)) 100%)" }}
                    >
                      {w.invocation && w.invocation.art !== null && <Art name={blessingArt(w.invocation, flowersOf(theme)[0])} sizes="60px" className="h-[12%] w-auto" />}
                      <p className="mt-2 font-script text-[clamp(1.6rem,4.6vh,2.6rem)] leading-tight text-maroon">
                        <T en={first.en} hi={first.hi} />
                      </p>
                      <p className="font-serif text-sm italic text-gold-deep">
                        <T en="weds" hi="संग" />
                      </p>
                      <p className="font-script text-[clamp(1.6rem,4.6vh,2.6rem)] leading-tight text-maroon">
                        <T en={second.en} hi={second.hi} />
                      </p>
                      <GoldDivider className="mt-1 w-[70%]" />
                      <p className="mt-1 font-display text-[0.6rem] font-light tracking-[0.2em] text-ink">{dotDate(mainEventOf(w))}</p>
                    </div>

                    <Art name="gate_frame" priority sizes="(min-width: 640px) 44vh, 84vw" className="absolute inset-0 h-full w-full" />

                    {/* carved doors */}
                    {(["left", "right"] as const).map((side) => (
                      <motion.div
                        key={side}
                        className={`absolute ${side === "left" ? "origin-left" : "origin-right"}`}
                        style={{ left: side === "left" ? DOOR.left : "50%", top: DOOR.top, width: DOOR.width, height: DOOR.height, willChange: "transform" }}
                        initial={false}
                        animate={{ rotateY: opening ? (side === "left" ? -100 : 100) : 0 }}
                        transition={{ duration: 1.6, ease: EASE, delay: opening ? 0.55 : 0 }}
                      >
                        <Art
                          name={side === "left" ? "gate_door_left" : "gate_door_right"}
                          priority
                          sizes="(min-width: 640px) 14vh, 26vw"
                          className="h-full w-full drop-shadow-[0_10px_18px_rgba(60,35,10,.35)]"
                        />
                      </motion.div>
                    ))}

                    {/* gold lotus wax seal on the door seam — it breaks first, then the doors open */}
                    <div className="pointer-events-none absolute left-1/2 top-[58%] z-10 w-[27%] -translate-x-[42.6%] -translate-y-[35.5%]">
                      <motion.button
                        type="button"
                        onClick={open}
                        disabled={stage !== "closed"}
                        aria-label="Break the seal and open the doors"
                        className="pointer-events-auto block w-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon focus-visible:ring-offset-2"
                        // the seal is stamped onto the doors (big → settle with a bounce), and breaks when opened
                        initial={{ scale: 1.9, opacity: 0, rotate: -25 }}
                        animate={
                          opening
                            ? { scale: [1, 1.12, 0.6], opacity: [1, 1, 0], rotate: [0, -6, 18], transition: { duration: 0.6, ease: "easeInOut" } }
                            : { scale: 1, opacity: 1, rotate: 0, transition: { type: "spring", stiffness: 260, damping: 13, delay: 0.55 } }
                        }
                        whileHover={opening ? undefined : { scale: 1.06 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Art name="royal_red_dark_gold_wax_seal" priority sizes="160px" className="h-auto w-full drop-shadow-[0_8px_14px_rgba(60,35,10,.45)]" />
                      </motion.button>
                    </div>

                    {/* the doors themselves are a button too */}
                    <button
                      type="button"
                      onClick={open}
                      disabled={stage !== "closed"}
                      aria-label="Open the palace doors"
                      className="absolute cursor-pointer rounded-t-full focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon"
                      style={{ left: DOOR.left, top: DOOR.top, width: "59.82%", height: DOOR.height }}
                    />
                  </motion.div>

                  <motion.div className="mt-4 flex flex-col items-center" animate={{ opacity: opening ? 0 : 1 }} transition={{ duration: 0.4 }}>
                    <button type="button" onClick={open} disabled={stage !== "closed"} className="btn-primary">
                      <DoorOpen className="h-4 w-4" aria-hidden="true" />
                      <T en="Open the Doors" hi="द्वार खोलें" />
                    </button>
                    <p className="mt-2 font-serif text-base italic text-ink-soft">
                      <T en="Tap the doors · best with sound on" hi="द्वार पर टैप करें · आवाज़ के साथ देखें" />
                    </p>
                  </motion.div>
                </motion.div>
              ) : (
                <CardOpening key={`card-${round}`} minimal={style === "minimal"} opening={opening} onOpen={open} />
              )}
            </AnimatePresence>
          </div>
          </FitAboveBar>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** The opening for themes without palace doors: an invitation card (or, for Minimal, a quiet monogram). */
function CardOpening({ minimal, opening, onOpen }: { minimal: boolean; opening: boolean; onOpen: () => void }) {
  const w = useWedding();
  const flower = flowersOf(useTheme())[0];
  const [a, b] = names(w);
  const main = mainEventOf(w);
  const guest = useGuest();
  return (
    <motion.div
      className="w-full max-w-md text-center"
      initial={{ opacity: 0, y: 24 }}
      animate={opening ? { opacity: 0, y: -30, scale: 1.06 } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.9, delay: opening && minimal ? 0.7 : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      {minimal ? (
        /* Minimal: an ivory envelope sealed with wax — the flap lifts and the seal breaks */
        <div className="px-6">
          <p className="font-display text-[0.65rem] uppercase tracking-[0.4em] text-ink-soft">
            <T en="Together with their families" hi="परिवार सहित" />
          </p>
          <p className="mt-5 font-serif text-[clamp(2.2rem,9vw,3rem)] font-normal leading-tight tracking-wide text-ink">
            <T en={`${a.en} & ${b.en}`} hi={`${a.hi} & ${b.hi}`} />
          </p>
          {guest && (
            <p className="mt-3 font-serif text-lg italic text-ink-soft">
              <T en={`Dear ${guest}`} hi={`प्रिय ${guest}`} />
            </p>
          )}
          <div className="relative mx-auto mt-10 aspect-[7/5] w-[min(78vw,340px)] [perspective:900px]">
            {/* envelope body with its folds */}
            <div className="absolute inset-0 rounded-[3px] border border-gold/50 bg-[rgb(var(--c-on-art-fill))] shadow-[0_30px_50px_-30px_rgba(0,0,0,.45)]" />
            <div aria-hidden="true" className="absolute inset-0 [clip-path:polygon(0_100%,50%_48%,100%_100%)] bg-[rgb(var(--c-champagne))] opacity-60" />
            {/* flap */}
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[58%] origin-top [clip-path:polygon(0_0,100%_0,50%_100%)] bg-[linear-gradient(180deg,rgb(var(--c-champagne)),rgb(var(--c-on-art-fill)))]"
              style={{ transformStyle: "preserve-3d" }}
              animate={{ rotateX: opening ? 180 : 0 }}
              transition={{ duration: 0.8, ease: [0.65, 0, 0.35, 1] }}
            />
            <motion.button
              type="button"
              onClick={onOpen}
              disabled={opening}
              aria-label="Break the seal and open the invitation"
              className="absolute left-1/2 top-[58%] w-[24%] -translate-x-1/2 -translate-y-1/2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-maroon"
              animate={opening ? { scale: [1, 1.15, 0.5], opacity: [1, 1, 0] } : { scale: 1, opacity: 1 }}
              whileHover={opening ? undefined : { scale: 1.06 }}
              transition={{ duration: 0.6 }}
            >
              <Art name="royal_red_dark_gold_wax_seal" priority sizes="120px" className="h-auto w-full drop-shadow-[0_6px_10px_rgba(60,20,10,.4)]" />
            </motion.button>
          </div>
          <p className="mt-6 font-serif text-base italic text-ink-soft">
            <T en="Tap the seal to open" hi="खोलने के लिए मुहर पर टैप करें" />
          </p>
          <p className="mt-6 font-display text-[0.68rem] uppercase tracking-[0.35em] text-ink-soft">
            {dotDate(main)} · <T en={w.city} hi={w.cityHi} />
          </p>
        </div>
      ) : (
        <button type="button" onClick={onOpen} disabled={opening} className="ornate-card group relative mx-4 block w-[calc(100%-2rem)] px-6 pb-9 pt-9 text-center transition hover:-translate-y-1" aria-label="Open the invitation">
          {(["left-3 top-3", "right-3 top-3 rotate-90", "bottom-3 right-3 rotate-180", "bottom-3 left-3 -rotate-90"] as const).map((pos) => (
            <Art key={pos} name={flower} sizes="40px" className={`absolute h-auto w-6 ${pos}`} />
          ))}
          {w.invocation && <p className={`${isLatin(w.invocation.title) ? "font-serif italic" : "font-deva"} text-lg text-maroon`}>{w.invocation.title}</p>}
          <p className="eyebrow mt-2">
            <T en="You are cordially invited" hi="आप सादर आमंत्रित हैं" />
          </p>
          {guest && (
            <p className="mt-2 font-serif text-lg italic text-ink-soft">
              <T en={`Dear ${guest}`} hi={`प्रिय ${guest}`} />
            </p>
          )}
          <p className="mt-5 font-script text-[clamp(2.8rem,12vw,3.8rem)] leading-[1.05] text-maroon">
            <T en={a.en} hi={a.hi} />
          </p>
          <p className="font-serif text-lg italic text-gold-deep">
            <T en="weds" hi="संग" />
          </p>
          <p className="font-script text-[clamp(2.8rem,12vw,3.8rem)] leading-[1.05] text-maroon">
            <T en={b.en} hi={b.hi} />
          </p>
          <GoldDivider className="mx-auto mt-4 w-44" />
          <p className="mt-3 font-display text-sm font-light tracking-[0.25em] text-ink">{dotDate(main)}</p>
          <span className="btn-primary mt-7 inline-flex">
            <DoorOpen className="h-4 w-4" aria-hidden="true" />
            <T en="Open Invitation" hi="निमंत्रण खोलें" />
          </span>
          <span className="mt-3 block font-serif text-base italic text-ink-soft">
            <T en="Tap the card · best with sound on" hi="कार्ड पर टैप करें · आवाज़ के साथ देखें" />
          </span>
        </button>
      )}
    </motion.div>
  );
}
