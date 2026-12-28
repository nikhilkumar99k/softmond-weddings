"use client";

import OpeningShowcase from "../OpeningShowcase";
import { Check, Copy, Flower2, MailOpen, Navigation } from "lucide-react";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { fromEvent } from "@/lib/calendar";
import { dateRange, dateRangeHi, fileId, mainEventOf, mapsDirectionsUrl, mapsEmbedUrl, names, splitPair, venueOf } from "@/lib/format";
import { currentUrl, whatsappShareUrl } from "@/lib/share";
import { SITE_URL } from "@/lib/site";
import type { Person, WeddingEvent } from "@/lib/types";
import AddToCalendar from "../AddToCalendar";
import { celebrate } from "../Celebration";
import { replayInvitation } from "../Hashtag";
import { T } from "../Lang";
import PhoneLink from "../PhoneLink";
import { Reveal } from "../ui";
import { useTheme, useWedding } from "../WeddingContext";
import WhatsAppIcon from "../WhatsAppIcon";
import SceneHero from "./SceneHero";
import SceneImage, { type SceneArt } from "./SceneImage";

/**
 * The page of First Dance and of the four devotional designs: plain sections in the scene's colours.
 * First Dance carries two large photographs; the devotional designs carry their own drawings
 * (sets 5 and 6 on light palettes, 7 and 8 on dark ones, where the first two show a pale haze).
 */

const useScene = () => useTheme().art.scene!;

export function Title({ en, hi }: { en: string; hi: string }) {
  return (
    <Reveal y={16}>
      <h2 className="scene-title text-balance text-center text-maroon">
        <T en={en} hi={hi} />
      </h2>
    </Reveal>
  );
}

function Drawing({ light, dark, alt }: { light: 5 | 6; dark: 7 | 8; alt: string }) {
  const scene = useScene();
  if (scene.kind !== "painting") return null;
  const cls = "mx-auto h-auto w-[min(78vw,24rem)]";
  return (
    <Reveal>
      <SceneImage name={`${scene.art}-${light}` as SceneArt} alt={alt} className={`scene-on-light ${cls}`} />
      <SceneImage name={`${scene.art}-${dark}` as SceneArt} alt={alt} className={`scene-on-dark ${cls}`} />
    </Reveal>
  );
}

/** colours **names** in the story */
export const Marked = ({ text }: { text: string }) => (
  <>{text.split("**").map((part, i) => (i % 2 ? <span key={i} className="text-maroon">{part}</span> : <Fragment key={i}>{part}</Fragment>))}</>
);

function Story() {
  const w = useWedding();
  const film = useScene().kind === "film";
  const words = (
    <>
      <Title en="A New Beginning" hi="एक नई शुरुआत" />
      <Reveal className="mx-auto mt-6 max-w-xl text-balance text-center font-serif text-xl leading-relaxed text-ink-soft">
        {w.story.map((p, i) => (
          <p key={i} className={i ? "mt-4" : ""}>
            <T en={<Marked text={p.en} />} hi={<Marked text={p.hi || p.en} />} />
          </p>
        ))}
      </Reveal>
    </>
  );
  if (film)
    return (
      <section id="story" aria-label="Our story" className="grid items-center lg:grid-cols-2">
        <SceneImage name="dance-dip" alt="The couple in a dip, under chandeliers" className="scene-tint scene-photo h-auto w-full" />
        <div className="px-5 pb-16 pt-10 lg:px-14">{words}</div>
      </section>
    );
  return (
    <section id="story" aria-label="Our story" className="px-5 py-20 sm:py-28">
      <Drawing light={5} dark={7} alt="" />
      <div className="mt-8">{words}</div>
      <div className="mx-auto mt-14 grid max-w-4xl gap-10 sm:grid-cols-3 sm:gap-8">
        {w.pillars.map((p, i) => (
          <Reveal key={p.title} delay={i * 0.08} className="text-center">
            <h3 className="font-serif text-2xl text-maroon">
              <T en={p.title} hi={p.hindi} />
            </h3>
            <p className="mx-auto mt-2 max-w-[17rem] text-balance font-serif text-lg leading-snug text-ink-soft">
              <T en={p.text} hi={p.textHi} />
            </p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Countdown() {
  const w = useWedding();
  const main = mainEventOf(w);
  const target = new Date(w.weddingDateISO).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const ms = now === null ? null : Math.max(0, target - now);
  const parts = [
    { v: ms === null ? null : Math.floor(ms / 864e5), en: "Days", hi: "दिन" },
    { v: ms === null ? null : Math.floor(ms / 36e5) % 24, en: "Hours", hi: "घंटे" },
    { v: ms === null ? null : Math.floor(ms / 6e4) % 60, en: "Minutes", hi: "मिनट" },
    { v: ms === null ? null : Math.floor(ms / 1e3) % 60, en: "Seconds", hi: "सेकंड" },
  ];
  return (
    <section id="countdown" aria-label="Countdown" className="scene-band px-4 py-16 text-center sm:py-24">
      {ms === 0 ? (
        <Title en="The celebrations have begun!" hi="उत्सव आरंभ हो गया!" />
      ) : (
        <Reveal className="mx-auto grid max-w-2xl grid-cols-4">
          <div role="timer" aria-label={parts[0].v === null ? "Countdown" : `${parts[0].v} days to go`} className="contents">
            {parts.map((p) => (
              <div key={p.en}>
                <p className="font-serif text-[clamp(2.4rem,12vw,5rem)] leading-none tabular-nums text-maroon">{p.v === null ? "–" : String(p.v).padStart(2, "0")}</p>
                <p className="mt-2 font-display text-sm text-ink-soft sm:text-base">
                  <T en={p.en} hi={p.hi} />
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      )}
      <Reveal className="mt-9">
        <AddToCalendar items={[fromEvent(main, w)]} filename={`${fileId(w)}.ics`} label={<T en="Save the Date" hi="तिथि सहेजें" />} variant="primary" dropUp />
      </Reveal>
    </section>
  );
}

/** an event's name, time, words, place and buttons */
export function EventBody({ e }: { e: WeddingEvent }) {
  const w = useWedding();
  const v = venueOf(w, e.venue);
  return (
    <>
      <h3 className="font-serif text-[1.75rem] leading-tight text-ink sm:text-4xl">
        <T en={e.title} hi={e.hindi} />
      </h3>
      {e.time && (
        <p className="mt-1 font-display text-base text-maroon">
          <T en={e.time} hi={e.timeHi} />
        </p>
      )}
      <p className="mt-2 font-serif text-lg leading-snug text-ink-soft">
        <T en={e.description} hi={e.descriptionHi} />
      </p>
      <p className="mt-2 font-serif text-lg text-ink">
        <T en={v.name} hi={v.nameHi} />
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-outline !px-4 !py-2.5">
          <Navigation className="h-4 w-4" aria-hidden="true" />
          <T en="Directions" hi="रास्ता देखें" />
        </a>
        <AddToCalendar items={[fromEvent(e, w)]} filename={`${fileId(w)}-${e.id}.ics`} compact label={<T en="Calendar" hi="कैलेंडर" />} dropUp />
      </div>
    </>
  );
}

function EventRow({ e }: { e: WeddingEvent }) {
  const [d, m] = e.dateLabel.split(" ");
  const [dHi, mHi] = e.dateLabelHi.split(" ");
  return (
    <Reveal y={14} className="grid grid-cols-[4.6rem_1fr] gap-4 border-t border-gold/45 py-8 sm:grid-cols-[8rem_1fr] sm:gap-8 sm:py-10">
      <p className="text-maroon">
        <span className="block font-serif text-5xl leading-[0.85] sm:text-7xl">
          <T en={d} hi={dHi} />
        </span>
        <span className="mt-2 block font-display text-sm leading-snug text-ink-soft sm:text-base">
          <T en={m} hi={mHi} />
          <br />
          <T en={e.day} hi={e.dayHi} />
        </span>
      </p>
      <div className="min-w-0">
        <EventBody e={e} />
      </div>
    </Reveal>
  );
}

function Events() {
  const w = useWedding();
  return (
    <section id="events" aria-label="Wedding events" className="px-5 py-20 sm:py-28">
      <Title en="The Festivities" hi="शुभ कार्यक्रम" />
      <div className="mx-auto mt-10 max-w-3xl border-b border-gold/45">
        {w.events.map((e) => (
          <EventRow key={e.id} e={e} />
        ))}
      </div>
      {w.events.length > 1 && (
        <Reveal className="mt-10 text-center">
          <AddToCalendar items={w.events.map((e) => fromEvent(e, w))} filename={`${fileId(w)}-all-events.ics`} label={<T en="Add All Events" hi="सभी कार्यक्रम जोड़ें" />} dropUp />
        </Reveal>
      )}
    </section>
  );
}

const Pair = ({ s }: { s: string }) => {
  const [a, b] = splitPair(s);
  return (
    <>
      {a}
      {b && <><br />{b}</>}
    </>
  );
};

function Side({ p }: { p: Person }) {
  return (
    <Reveal className="text-center">
      <p className="font-script text-6xl leading-tight text-maroon">
        <T en={p.name} hi={p.nameHi} />
      </p>
      <p className="mt-3 font-serif text-lg italic text-ink-soft">
        <T en={p.relation} hi={p.relationHi} />
      </p>
      <p className="font-serif text-xl leading-snug text-ink">
        <T en={<Pair s={p.parents} />} hi={<Pair s={p.parentsHi || p.parents} />} />
      </p>
      <p className="mt-2 font-serif text-lg text-ink-soft">
        <T en={p.address} hi={p.addressHi} />
      </p>
    </Reveal>
  );
}

export function Family({ art }: { art?: ReactNode }) {
  const { family, couple } = useWedding();
  const bride = <Side p={family.bride} />;
  const groom = <Side p={family.groom} />;
  return (
    <section id="family" aria-label="Families" className="scene-band px-5 py-20 sm:py-28">
      {art}
      <Title en="With Love & Blessings" hi="स्नेह एवं आशीर्वाद सहित" />
      {family.grandparents && (
        <Reveal className="mt-8 text-center">
          <p className="font-serif text-lg italic text-ink-soft">
            <T en="With the blessings of" hi="पूज्य आशीर्वाद" />
          </p>
          <p className="font-serif text-xl leading-snug text-ink">
            <T en={<Pair s={family.grandparents} />} hi={<Pair s={family.grandparentsHi || family.grandparents} />} />
          </p>
        </Reveal>
      )}
      <div className="mx-auto mt-12 grid max-w-4xl gap-14 sm:grid-cols-2 sm:gap-8">
        {couple.first === "groom" ? groom : bride}
        {couple.first === "groom" ? bride : groom}
      </div>
      {family.hosts && (
        <Reveal className="mt-14 text-center">
          <p className="font-serif text-lg italic text-ink-soft">
            <T en={family.hosts.english} hi={family.hosts.hindi} />
          </p>
          <p className="text-balance font-serif text-xl text-ink">
            <T en={family.hosts.names} hi={family.hosts.namesHi} />
          </p>
          {family.hosts.phone && <PhoneLink phone={family.hosts.phone} />}
        </Reveal>
      )}
      {family.circles.length > 0 && (
        <div className="mx-auto mt-12 flex max-w-4xl flex-wrap justify-center gap-x-12 gap-y-8">
          {family.circles.map((c) => (
            <Reveal key={c.english} className="min-w-[13rem] max-w-[17rem] text-center">
              <p className="font-serif text-lg italic text-ink-soft">
                <T en={c.english} hi={c.hindi} />
              </p>
              <p className="text-balance font-serif text-lg leading-snug text-ink">
                <T en={c.names.join(", ")} hi={(c.namesHi.length ? c.namesHi : c.names).join(", ")} />
              </p>
              {c.phone && <PhoneLink phone={c.phone} />}
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

/** a small button that says "Copied" for a moment */
function CopyButton({ text, children }: { text: string; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the text is on screen to copy by hand */
    }
  };
  return (
    <button type="button" onClick={copy} className="btn-outline" aria-live="polite">
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? <T en="Copied" hi="कॉपी हो गया" /> : children}
    </button>
  );
}

export function Venue() {
  const w = useWedding();
  const used = w.venues.filter((v) => w.events.some((e) => e.venue === v.id));
  const [active, setActive] = useState(venueOf(w, mainEventOf(w).venue).id);
  const v = venueOf(w, active);
  return (
    <section id="venue" aria-label="Venue and directions" className="px-5 py-20 sm:py-28">
      <Title en="Finding Your Way" hi="आपका मार्ग" />
      {used.length > 1 && (
        <Reveal className="mt-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Choose venue">
          {used.map((x) => (
            <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-controls="venue-panel" aria-selected={x.id === active} onClick={() => setActive(x.id)} className={x.id === active ? "btn-primary" : "btn-outline"}>
              <T en={x.short} hi={x.shortHi} />
            </button>
          ))}
        </Reveal>
      )}
      <Reveal className="mx-auto mt-10 grid max-w-5xl items-center gap-8 lg:grid-cols-2" id="venue-panel" role={used.length > 1 ? "tabpanel" : undefined} aria-labelledby={used.length > 1 ? `tab-${v.id}` : undefined}>
        <iframe key={v.id} title={`Map showing ${v.name}`} src={mapsEmbedUrl(v)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="scene-map aspect-[4/3] w-full border-0 bg-ivory-deep" />
        <div className="text-center lg:text-left">
          <h3 className="text-balance font-serif text-3xl leading-tight text-maroon sm:text-4xl">
            <T en={v.name} hi={v.nameHi} />
          </h3>
          <p className="mt-3 font-serif text-lg leading-snug text-ink-soft">
            <T en={v.address} hi={v.addressHi} />
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
            <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <T en="Get Directions" hi="रास्ता देखें" />
            </a>
            <CopyButton text={v.address.startsWith(v.name) ? v.address : `${v.name}, ${v.address}`}>
              <T en="Copy Address" hi="पता कॉपी करें" />
            </CopyButton>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/** the closing words, the flower shower (`blessings`), hashtag, sharing and contacts under one picture (`art`) */
export function Closing({ art, blessings = false, band = true }: { art: ReactNode; blessings?: boolean; band?: boolean }) {
  const w = useWedding();
  const { world } = useTheme().art;
  const [a, b] = names(w);
  const [thanks, setThanks] = useState(0);
  return (
    <footer className={band ? "scene-band pt-20 sm:pt-28" : ""}>
      {art}
      <div className="px-5 pb-32 pt-10 text-center">
        <Title en="A Heartfelt Invitation" hi="सादर आमंत्रण" />
        <Reveal className="mx-auto mt-5 max-w-xl text-balance font-serif text-xl leading-relaxed text-ink">
          <T en={w.closingMessage} hi={w.closingMessageHi} />
        </Reveal>
        {blessings && (
          <Reveal className="mt-8">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                celebrate({ mode: "shower" });
                setThanks((n) => n + 1);
              }}
            >
              <Flower2 className="h-4 w-4" aria-hidden="true" />
              <T en="Shower Blessings" hi="पुष्प वर्षा करें" />
            </button>
            <p className="mt-3 min-h-[1.8rem] font-serif text-lg text-maroon" aria-live="polite">
              {thanks > 0 && <T en={`Thank you! Your blessings are on their way to ${a.en} & ${b.en}`} hi={`धन्यवाद! आपका आशीर्वाद ${a.hi} और ${b.hi} तक पहुँच रहा है`} />}
            </p>
          </Reveal>
        )}

        <Reveal className="mt-14" id="hashtag">
          <p className="break-words font-serif text-[clamp(1.5rem,7vw,2.6rem)] text-maroon">{w.hashtag}</p>
          <p className="mb-5 mt-1 font-serif text-lg text-ink-soft">
            <T en={dateRange(w)} hi={dateRangeHi(w)} />
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <CopyButton text={w.hashtag}>
              <T en="Copy hashtag" hi="हैशटैग कॉपी करें" />
            </CopyButton>
            <a href={whatsappShareUrl(w, SITE_URL)} onClick={(e) => (e.currentTarget.href = whatsappShareUrl(w, currentUrl()))} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <WhatsAppIcon className="h-4 w-4" />
              <T en="Share on WhatsApp" hi="व्हाट्सऐप पर भेजें" />
            </a>
          </div>
        </Reveal>

        {w.contacts.length > 0 && (
          <Reveal className="mt-14">
            <h3 className="font-serif text-2xl text-maroon">
              <T en="Contact" hi="संपर्क सूत्र" />
            </h3>
            <ul className="mt-3 flex flex-wrap justify-center gap-x-12 gap-y-4">
              {w.contacts.map((c) => (
                <li key={c.phone}>
                  <p className="font-serif text-lg text-ink">
                    <T en={c.name} hi={c.nameHi} />
                  </p>
                  <PhoneLink phone={c.phone} />
                </li>
              ))}
            </ul>
          </Reveal>
        )}
        <button type="button" onClick={replayInvitation} className="mt-12 inline-flex min-h-[44px] items-center gap-2 font-serif text-lg text-maroon underline decoration-gold underline-offset-4">
          <MailOpen className="h-4 w-4" aria-hidden="true" />
          <T en={world ? "Play the opening again" : "Close the curtains and play again"} hi="निमंत्रण फिर से खोलें" />
        </button>
      </div>
    </footer>
  );
}

export default function SceneInvitation() {
  const film = useScene().kind === "film";
  return (
    <>
      <main>
        <SceneHero />
        <Countdown />
        <OpeningShowcase />
        <Story />
        <Events />
        <Family />
        <Venue />
      </main>
      <Closing
        band={!film}
        blessings={!film}
        art={
          film ? (
            <SceneImage name="dance-above" alt="The couple dancing, seen from above" className="scene-tint scene-photo mx-auto h-auto w-full max-w-3xl" />
          ) : (
            <Drawing light={6} dark={8} alt="" />
          )
        }
      />
    </>
  );
}
