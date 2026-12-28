"use client";

import { motion } from "framer-motion";
import { Check, ChevronDown, Copy, MailOpen, MapPin, Navigation } from "lucide-react";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { fromEvent } from "@/lib/calendar";
import { dateRange, dateRangeHi, dots, fileId, hashtagParts, mainEventOf, mapsDirectionsUrl, mapsEmbedUrl, names, splitPair, venueOf } from "@/lib/format";
import { currentUrl, whatsappShareUrl } from "@/lib/share";
import type { Person, WeddingEvent } from "@/lib/types";
import AddToCalendar from "../AddToCalendar";
import { replayInvitation } from "../Hashtag";
import { T } from "../Lang";
import PhoneLink from "../PhoneLink";
import { useDemo, useWedding } from "../WeddingContext";
import OpeningShowcase from "../OpeningShowcase";
import WhatsAppIcon from "../WhatsAppIcon";
import Glitter from "./Glitter";
import Stage from "./Stage";
import StageTitle from "./StageTitle";

/**
 * Crimson Stage — a modern, cinematic invitation: full-screen chapters in rich red and white,
 * big light numerals, glass cards and a spotlight. Same wedding data as every design, its own layout.
 */

const ease = [0.22, 1, 0.36, 1] as const;

function Rise({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 1, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/** "01 — The Date" chapter heading */
function Chapter({ n, en, hi, title, titleHi }: { n: string; en: string; hi: string; title: string; titleHi: string }) {
  return (
    <Rise className="mb-12 flex flex-col items-center text-center sm:mb-16">
      <p className="stage-caps flex items-center gap-3">
        <span className="font-light tabular-nums opacity-70">{n}</span>
        <span className="h-px w-8 bg-[rgb(var(--c-ink)/0.4)]" aria-hidden="true" />
        <T en={en} hi={hi} />
      </p>
      <h2 className="stage-glow mt-4 font-script text-[clamp(2.8rem,12vw,4.6rem)] leading-[1.1] text-ink">
        <T en={title} hi={titleHi} />
      </h2>
    </Rise>
  );
}

/** colours **names** in the story */
function Marked({ text }: { text: string }) {
  return (
    <>
      {text.split("**").map((part, i) =>
        i % 2 ? (
          <span key={i} className="font-script text-[1.35em] not-italic text-ink">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}

// ---------- 00 · the stage ----------
function Home() {
  const demo = useDemo();
  return (
    <section id="home" aria-label="Invitation" className="relative">
      <Stage className="flex min-h-[calc(100svh-var(--demo-bar,0px)-var(--demo-foot,0px))] flex-col items-center justify-center pb-24 pt-24">
        <StageTitle animate={!demo} />
        <a href="#countdown" aria-label="Scroll down" className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce text-ink-soft">
          <ChevronDown className="h-6 w-6" strokeWidth={1.2} />
        </a>
      </Stage>
    </section>
  );
}

// ---------- 01 · countdown ----------
function left(target: number, now: number) {
  const ms = Math.max(0, target - now);
  return { days: Math.floor(ms / 864e5), hours: Math.floor(ms / 36e5) % 24, minutes: Math.floor(ms / 6e4) % 60, seconds: Math.floor(ms / 1e3) % 60 };
}

function Countdown() {
  const w = useWedding();
  const main = mainEventOf(w);
  const target = new Date(w.weddingDateISO).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const d = now === null ? null : left(target, now);
  const parts = [
    { v: d?.days, en: "Days", hi: "दिन" },
    { v: d?.hours, en: "Hours", hi: "घंटे" },
    { v: d?.minutes, en: "Minutes", hi: "मिनट" },
    { v: d?.seconds, en: "Seconds", hi: "सेकंड" },
  ];
  return (
    <section id="countdown" aria-label="Countdown" className="stage-section">
      <Chapter n="01" en="Save the date" hi="शुभ तिथि" title="Until We Say Yes" titleHi="शुभ घड़ी तक" />
      <Rise className="mx-auto grid max-w-3xl grid-cols-4 divide-x divide-[rgb(var(--c-ink)/0.18)]">
        {parts.map((p) => (
          <div key={p.en} className="flex flex-col items-center px-1">
            <span className="font-display text-[clamp(2.2rem,11vw,4.5rem)] font-extralight tabular-nums leading-none text-ink">{p.v === undefined ? "–" : String(p.v).padStart(2, "0")}</span>
            <span className="stage-caps mt-3 !text-[0.58rem] sm:!text-[0.68rem]">
              <T en={p.en} hi={p.hi} />
            </span>
          </div>
        ))}
      </Rise>
      <Rise delay={0.15} className="mt-12 flex flex-col items-center text-center">
        <p className="font-serif text-xl italic text-ink-soft">
          <T en={`${main.day}, ${main.dateLabel}`} hi={`${main.dayHi}, ${main.dateLabelHi}`} />
        </p>
        <p className="mt-1 font-serif text-lg text-ink-soft">
          <T en={dots(main.time, w.city)} hi={dots(main.timeHi, w.cityHi)} />
        </p>
        <div className="mt-7">
          <AddToCalendar items={[fromEvent(main, w)]} filename={`${fileId(w)}.ics`} label={<T en="Save the Date" hi="तिथि सहेजें" />} />
        </div>
      </Rise>
    </section>
  );
}

// ---------- 02 · story ----------
function Story() {
  const w = useWedding();
  return (
    <section id="story" aria-label="Our story" className="stage-section">
      <Chapter n="02" en="Our story" hi="हमारी कहानी" title="A New Beginning" titleHi="एक नई शुरुआत" />
      <Rise className="mx-auto max-w-2xl text-center">
        <span aria-hidden="true" className="block font-serif text-7xl leading-none text-[rgb(var(--c-ink)/0.25)]">“</span>
        {w.story.map((p, i) => (
          <p key={i} className="mt-4 text-balance font-serif text-xl italic leading-relaxed text-ink-soft sm:text-2xl">
            <T en={<Marked text={p.en} />} hi={<Marked text={p.hi} />} />
          </p>
        ))}
      </Rise>
      <div className="mx-auto mt-16 grid max-w-4xl gap-px overflow-hidden rounded-3xl bg-[rgb(var(--c-ink)/0.14)] sm:grid-cols-3">
        {w.pillars.map((p, i) => (
          <Rise key={p.title} delay={i * 0.1} className="bg-[rgb(var(--c-paper))] px-6 py-8 text-center">
            <p className="font-display text-3xl font-extralight text-[rgb(var(--c-ink)/0.45)]">0{i + 1}</p>
            <p className="mt-3 font-display text-sm uppercase tracking-[0.25em] text-ink">
              <T en={p.title} hi={p.hindi} />
            </p>
            <p className="mt-3 font-serif text-lg leading-snug text-ink-soft">
              <T en={p.text} hi={p.textHi} />
            </p>
          </Rise>
        ))}
      </div>
    </section>
  );
}

// ---------- 03 · events ----------
function EventCard({ e, i }: { e: WeddingEvent; i: number }) {
  const w = useWedding();
  const v = venueOf(w, e.venue);
  const [d] = e.dateLabel.split(" ");
  return (
    <Rise delay={i * 0.08} className="stage-glass grid grid-cols-[auto_1fr] gap-5 p-6 sm:gap-8 sm:p-8">
      <div className="flex flex-col items-center border-r border-[rgb(var(--c-ink)/0.15)] pr-5 sm:pr-8">
        <span className="font-display text-5xl font-extralight leading-none text-ink sm:text-6xl">{d}</span>
        <span className="stage-caps mt-2 !text-[0.6rem]">
          <T en={e.dateLabel.split(" ").slice(1).join(" ")} hi={e.dateLabelHi.split(" ").slice(1).join(" ")} />
        </span>
        <span className="mt-1 font-serif text-sm italic text-ink-soft">
          <T en={e.day} hi={e.dayHi} />
        </span>
      </div>
      <div className="min-w-0">
        <h3 className="font-script text-4xl leading-tight text-ink">
          <T en={e.title} hi={e.hindi} />
        </h3>
        {e.time && (
          <p className="stage-caps mt-1 !tracking-[0.22em]">
            <T en={e.time} hi={e.timeHi} />
          </p>
        )}
        <p className="mt-3 font-serif text-lg leading-snug text-ink-soft">
          <T en={e.description} hi={e.descriptionHi} />
        </p>
        <p className="mt-3 flex items-start gap-2 font-serif text-base text-ink">
          <MapPin className="mt-1 h-4 w-4 shrink-0 text-ink-soft" strokeWidth={1.4} aria-hidden="true" />
          <T en={v.name} hi={v.nameHi} />
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="stage-btn">
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            <T en="Directions" hi="रास्ता" />
          </a>
          <AddToCalendar items={[fromEvent(e, w)]} filename={`${fileId(w)}-${e.id}.ics`} compact label={<T en="Calendar" hi="कैलेंडर" />} />
        </div>
      </div>
    </Rise>
  );
}

function Events() {
  const w = useWedding();
  return (
    <section id="events" aria-label="Events" className="stage-section">
      <Chapter n="03" en="The celebrations" hi="शुभ कार्यक्रम" title="The Festivities" titleHi="उत्सव" />
      <Rise className="-mt-6 mb-10 text-center font-serif text-lg italic text-ink-soft">
        <T en={dateRange(w)} hi={dateRangeHi(w)} />
      </Rise>
      <div className="mx-auto grid max-w-3xl gap-5">
        {w.events.map((e, i) => (
          <EventCard key={e.id} e={e} i={i} />
        ))}
      </div>
      {w.events.length > 1 && (
        <Rise className="mt-10 flex justify-center">
          <AddToCalendar items={w.events.map((e) => fromEvent(e, w))} filename={`${fileId(w)}.ics`} label={<T en="Add all events" hi="सभी कार्यक्रम सहेजें" />} />
        </Rise>
      )}
    </section>
  );
}

// ---------- 04 · families ----------
function Side({ role, roleHi, p, name, nameHi }: { role: string; roleHi: string; p: Person; name: string; nameHi: string }) {
  const [m, f] = splitPair(p.parents);
  const [mh, fh] = splitPair(p.parentsHi || p.parents);
  return (
    <Rise className="flex flex-col items-center text-center">
      <p className="stage-caps">
        <T en={role} hi={roleHi} />
      </p>
      <p className="stage-glow mt-3 font-script text-6xl text-ink">
        <T en={name} hi={nameHi} />
      </p>
      <p className="mt-4 font-serif text-base italic text-ink-soft">
        <T en={p.relation} hi={p.relationHi} />
      </p>
      <p className="mt-1 font-serif text-xl leading-snug text-ink">
        <T en={<>{m}<br />{f}</>} hi={<>{mh}<br />{fh}</>} />
      </p>
      <p className="mt-3 font-serif text-base text-ink-soft">
        <T en={p.address} hi={p.addressHi} />
      </p>
    </Rise>
  );
}

function Family() {
  const w = useWedding();
  const { family, couple } = w;
  const groom = <Side role="The Groom" roleHi="वर" p={family.groom} name={couple.groom} nameHi={couple.groomHi} />;
  const bride = <Side role="The Bride" roleHi="वधू" p={family.bride} name={couple.bride} nameHi={couple.brideHi} />;
  const [g1, g2] = family.grandparents ? splitPair(family.grandparents) : ["", ""];
  const [gh1, gh2] = family.grandparents ? splitPair(family.grandparentsHi || family.grandparents) : ["", ""];
  return (
    <section id="family" aria-label="Families" className="stage-section">
      <Chapter n="04" en="Two families" hi="दो परिवार" title="With Love & Blessings" titleHi="स्नेह एवं आशीर्वाद" />
      {family.grandparents && (
        <Rise className="mb-14 text-center">
          <p className="font-serif text-lg italic text-ink-soft">
            <T en="With the blessings of" hi="पूज्य आशीर्वाद" />
          </p>
          <p className="mt-1 font-serif text-xl text-ink">
            <T en={<>{g1}<br />{g2}</>} hi={<>{gh1}<br />{gh2}</>} />
          </p>
        </Rise>
      )}
      <div className="mx-auto grid max-w-4xl items-start gap-12 sm:grid-cols-[1fr_auto_1fr] sm:gap-8">
        {couple.first === "groom" ? groom : bride}
        <div className="flex items-center justify-center self-center font-serif text-5xl italic text-[rgb(var(--c-ink)/0.35)]" aria-hidden="true">
          &amp;
        </div>
        {couple.first === "groom" ? bride : groom}
      </div>

      {(family.hosts || family.circles.length > 0) && (
        <div className="stage-glass mx-auto mt-16 max-w-3xl px-6 py-10 text-center sm:px-10">
          {family.hosts && (
            <Rise>
              <p className="stage-caps">
                <T en="Lovingly invited by" hi="निवेदक" />
              </p>
              <p className="mt-3 font-serif text-2xl text-ink">
                <T en={family.hosts.names} hi={family.hosts.namesHi} />
              </p>
              {family.hosts.phone && <PhoneLink phone={family.hosts.phone} className="mt-2 !text-ink-soft" />}
            </Rise>
          )}
          {family.circles.length > 0 && (
            <div className="mt-8 grid gap-6 border-t border-[rgb(var(--c-ink)/0.15)] pt-8 sm:grid-cols-3">
              {family.circles.map((c) => (
                <Rise key={c.english}>
                  <p className="stage-caps !text-[0.62rem]">
                    <T en={c.english} hi={c.englishHi} />
                  </p>
                  <p className="mt-2 font-serif text-lg leading-snug text-ink">
                    <T en={c.names.join(", ")} hi={(c.namesHi.length ? c.namesHi : c.names).join(", ")} />
                  </p>
                </Rise>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

// ---------- 05 · venue ----------
function Venue() {
  const w = useWedding();
  const [active, setActive] = useState(venueOf(w, mainEventOf(w).venue).id);
  const v = venueOf(w, active);
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(v.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <section id="venue" aria-label="Venue and directions" className="stage-section">
      <Chapter n="05" en="Venue" hi="स्थान" title="Finding Your Way" titleHi="आपका मार्ग" />
      {w.venues.length > 1 && (
        <div className="mb-8 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Venues">
          {w.venues.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={x.id === active} onClick={() => setActive(x.id)} className={`stage-tab ${x.id === active ? "is-on" : ""}`}>
              <T en={x.short} hi={x.shortHi} />
            </button>
          ))}
        </div>
      )}
      <Rise className="stage-glass mx-auto max-w-3xl overflow-hidden p-0">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[rgb(var(--c-paper))]">
          <iframe key={v.id} title={`Map of ${v.name}`} src={mapsEmbedUrl(v)} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="stage-map absolute inset-0 h-full w-full border-0" />
        </div>
        <div className="p-6 text-center sm:p-8">
          <h3 className="font-script text-4xl text-ink">
            <T en={v.name} hi={v.nameHi} />
          </h3>
          {v.subtitle && (
            <p className="stage-caps mt-1">
              <T en={v.subtitle} hi={v.subtitleHi ?? v.subtitle} />
            </p>
          )}
          <p className="mt-3 font-serif text-lg text-ink-soft">
            <T en={v.address} hi={v.addressHi} />
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="stage-btn stage-btn-solid">
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <T en="Get directions" hi="रास्ता देखें" />
            </a>
            <button type="button" onClick={copy} className="stage-btn">
              {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
              {copied ? <T en="Copied" hi="कॉपी हो गया" /> : <T en="Copy address" hi="पता कॉपी करें" />}
            </button>
          </div>
        </div>
      </Rise>
    </section>
  );
}

// ---------- 06 · blessings, hashtag & share ----------
function Closing() {
  const w = useWedding();
  const [a, b] = names(w);
  const parts = hashtagParts(w.hashtag);
  const [copied, setCopied] = useState(false);
  const [share, setShare] = useState("");
  useEffect(() => setShare(whatsappShareUrl(w, currentUrl())), [w]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(w.hashtag);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <footer>
      <section aria-label="Blessings" className="stage-section">
        <Chapter n="06" en="With love" hi="सप्रेम" title="A Heartfelt Invitation" titleHi="सादर आमंत्रण" />
        <Rise className="mx-auto max-w-2xl text-center">
          <p className="text-balance font-serif text-2xl italic leading-relaxed text-ink">
            <T en={`“${w.closingMessage}”`} hi={`“${w.closingMessageHi}”`} />
          </p>
        </Rise>
      </section>

      {/* the hashtag on a panel of glitter */}
      <section id="hashtag" aria-label="Official wedding hashtag" className="px-4 pb-16">
        <Rise className="relative mx-auto max-w-2xl overflow-hidden rounded-[2rem] border border-[rgb(var(--c-ink)/0.2)] px-6 py-14 text-center shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)]">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(80%_70%_at_50%_40%,rgb(var(--c-wash)),rgb(var(--c-paper)))]" />
          <Glitter className="absolute inset-0 -z-10 opacity-70" density={0.02} />
          <p className="stage-caps">
            <T en="Official wedding hashtag" hi="आधिकारिक वेडिंग हैशटैग" />
          </p>
          <p className="stage-glow mt-4 break-words font-display text-[clamp(1.6rem,7vw,2.6rem)] font-light tracking-wide text-ink">
            {parts ? (
              <>
                {parts[0]}
                <span className="font-script text-[1.3em]">Weds</span>
                {parts[1]}
              </>
            ) : (
              w.hashtag
            )}
          </p>
          <p className="mt-3 font-serif text-lg italic text-ink-soft">
            <T en="Share your photos & blessings with it" hi="अपनी तस्वीरें और शुभकामनाएँ इसके साथ साझा करें" />
          </p>
          <button type="button" onClick={copy} className="stage-btn mt-6">
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copied ? <T en="Copied" hi="कॉपी हो गया" /> : <T en={`Copy ${w.hashtag}`} hi={`${w.hashtag} कॉपी करें`} />}
          </button>
        </Rise>
      </section>

      <section aria-label="Share and contact" className="border-t border-[rgb(var(--c-ink)/0.12)] px-4 pb-32 pt-14 text-center">
        <Rise className="mx-auto max-w-xl">
          <p className="stage-glow whitespace-nowrap font-script text-[clamp(2.6rem,12vw,4.2rem)] text-ink">
            <T en={a.en} hi={a.hi} /> <span className="font-serif text-[0.5em] italic text-ink-soft">&amp;</span> <T en={b.en} hi={b.hi} />
          </p>
          <p className="stage-caps mt-2">
            <T en={dateRange(w)} hi={dateRangeHi(w)} />
          </p>
          <a href={share || undefined} target="_blank" rel="noopener noreferrer" className="stage-btn stage-btn-solid mt-8 !px-7 !py-3.5">
            <WhatsAppIcon className="h-4 w-4" />
            <T en="Share on WhatsApp" hi="व्हाट्सऐप पर भेजें" />
          </a>
          {w.contacts.length > 0 && (
            <div className="mt-12">
              <p className="stage-caps">
                <T en="Contact" hi="संपर्क" />
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {w.contacts.map((c) => (
                  <div key={c.phone}>
                    <p className="font-serif text-lg text-ink">
                      <T en={c.name} hi={c.nameHi} />
                    </p>
                    <PhoneLink phone={c.phone} className="!text-ink-soft" />
                  </div>
                ))}
              </div>
            </div>
          )}
          <button type="button" onClick={replayInvitation} className="stage-caps mt-12 inline-flex items-center gap-2 border-b border-[rgb(var(--c-ink)/0.35)] pb-1 hover:text-ink">
            <MailOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <T en="Replay the invitation" hi="निमंत्रण फिर से देखें" />
          </button>
          <p className="mt-10 font-serif text-base italic text-ink-soft">
            <T en={`Made with love for ${a.en} & ${b.en}`} hi={`${a.hi} एवं ${b.hi} के लिए प्रेम सहित`} />
          </p>
        </Rise>
      </section>
    </footer>
  );
}

export default function StageInvitation() {
  return (
    <>
      <main>
        <Home />
        <Countdown />
        <OpeningShowcase />
        <Story />
        <Events />
        <Family />
        <Venue />
      </main>
      <Closing />
    </>
  );
}
