"use client";

import { Clock, Flame, Flower2, Gem, MapPin, Navigation } from "lucide-react";
import type { WeddingEvent } from "@/lib/types";
import { countWord, countWordHi, fileId, mapsDirectionsUrl, shortDate, shortDateHi, venueOf } from "@/lib/format";
import { useTheme, useWedding } from "../WeddingContext";
import Art, { type ArtName } from "../Art";
import { T } from "../Lang";
import { fromEvent } from "@/lib/calendar";
import AddToCalendar from "../AddToCalendar";
import { Reveal, SectionHeading } from "../ui";
import Slider from "../Slider";

const icons = { flower: Flower2, rings: Gem, flame: Flame } as const;
/** haldi yellow · light gold · saffron — no pink */
const dayTint: Record<WeddingEvent["art"], string> = { haldi: "rgb(var(--c-champagne))", rings: "rgb(var(--c-ivory-deep))", vivah: "rgb(var(--c-sand))" };
const ROYAL_ART: Record<WeddingEvent["art"], ArtName[]> = {
  haldi: ["dholak_haldi_bowls", "mehendi_henna_hands"],
  rings: ["wedding_rings_florals", "sangeet_wedding_dance"],
  vivah: ["vivah_vedi_ceremony_altar", "bridal_doli_palanquin"],
};

/** the pictures for an event: the theme's own set, or the Royal Palace one */
function useEventArt() {
  const { art } = useTheme();
  return (kind: WeddingEvent["art"]): ArtName[] => art.eventArt?.[kind] ?? ROYAL_ART[kind];
}

/** Colour the chosen words inside a description (sindoor red → saffron), keep the rest as plain text. */
function withHighlight(text: string, phrase?: string) {
  const i = phrase ? text.indexOf(phrase) : -1;
  if (!phrase || i === -1) return text;
  return (
    <>
      {text.slice(0, i)}
      <span
        className="bg-clip-text font-semibold text-transparent"
        style={{ backgroundImage: "linear-gradient(90deg, rgb(var(--c-maroon-light)) 0%, rgb(var(--c-maroon)) 45%, rgb(var(--c-gold-deep)) 100%)" }}
      >
        {phrase}
      </span>
      {text.slice(i + phrase.length)}
    </>
  );
}

function EventCard({ e, i }: { e: WeddingEvent; i: number }) {
  const w = useWedding();
  const pics = useEventArt()(e.art);
  const themed = !!useTheme().art.eventArt;
  const v = venueOf(w, e.venue);
  const Icon = icons[e.icon];
  const [d, month, year] = e.dateLabel.split(" ");
  const monthHi = e.dateLabelHi.split(" ")[1];
  return (
    <Reveal
      delay={i * 0.12}
      // wide side margins so cards waiting off-screen in the phone slider are already visible when swiped in
      viewport={{ once: true, margin: "-40px 800px -40px 800px" }}
      className="ornate-card group flex h-full flex-col transition duration-500 hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgba(86,20,32,.55)]"
    >
      <div className="relative m-3 flex aspect-[16/10] items-center justify-center overflow-hidden rounded-t-[999px] rounded-b-[1.1rem] border border-gold/25" style={{ background: `radial-gradient(80% 90% at 50% 70%, rgb(var(--c-ivory)) 0%, ${dayTint[e.art]} 100%)` }}>
        {e.art === "rings" && !themed && (
          <>
            <Art name="sitar_floral_accent" sizes="80px" className="absolute bottom-2 left-1 h-auto w-14 opacity-25" />
            <Art name="shehnai_tabla_instruments" sizes="100px" className="absolute bottom-2 right-1 h-auto w-20 opacity-25" />
          </>
        )}
        <div className="relative flex h-[84%] w-full items-end justify-center gap-1 px-3">
          {pics.map((a) => (
            <Art key={a} name={a} decorative={false} sizes="260px" className={`h-full w-auto object-contain transition duration-[1.2s] group-hover:scale-105 ${pics.length > 1 ? "max-w-[48%]" : "max-w-[92%]"}`} />
          ))}
        </div>
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-gold/40 bg-ivory px-4 py-1.5 shadow-soft">
          <Icon className="h-4 w-4 text-maroon" aria-hidden="true" />
          <span className="font-display text-xs uppercase tracking-[0.16em] text-maroon">
            <T en={`Day ${i + 1}`} hi={`दिन ${i + 1}`} />
          </span>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col items-center px-6 pb-8 pt-3 text-center">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-5xl text-gold-deep">{d}</span>
          <span className="text-left font-display text-xs uppercase leading-tight tracking-[0.16em] text-ink-soft">
            <T en={month} hi={monthHi} />
            <br />
            {year} · <T en={e.day} hi={e.dayHi} />
          </span>
        </div>
        <h3 className="mt-4 text-balance text-maroon">
          <T en={<span className={`whitespace-nowrap font-script leading-tight ${e.title.length > 18 ? "text-[1.35rem] sm:text-[1.7rem]" : "text-[1.85rem] sm:text-3xl"}`}>{e.title}</span>} hi={<span className="font-deva text-2xl">{e.hindi}</span>} />
        </h3>
        <p className="mt-4 font-serif text-lg leading-relaxed text-ink-soft">
          <T en={withHighlight(e.description, e.highlight)} hi={withHighlight(e.descriptionHi, e.highlightHi)} />
        </p>

        <dl className="mt-6 w-full space-y-3 border-t border-gold/25 pt-5 text-left font-serif text-base">
          {e.time && (
            <div className="flex gap-3">
              <dt className="sr-only">Time</dt>
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
              <dd className="font-medium text-maroon">
                <T en={e.time} hi={e.timeHi} />
              </dd>
            </div>
          )}
          <div className="flex gap-3">
            <dt className="sr-only">Venue</dt>
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
            <dd className="leading-snug">
              {v.address.startsWith(v.name) ? (
                <span className="block text-balance font-medium text-maroon">
                  <T en={v.address} hi={v.addressHi} />
                </span>
              ) : (
                <>
                  <span className="block text-balance font-medium text-maroon">
                    <T en={v.name} hi={v.nameHi} />
                  </span>
                  {v.logo && (
                    <Art name={v.logo as ArtName} decorative={false} sizes="80px" className="my-1.5 h-8 w-auto drop-shadow-[0_3px_6px_rgba(0,0,0,.15)]" />
                  )}
                  {v.subtitle && (
                    <span className="block text-sm italic text-ink-soft">
                      <T en={v.subtitle} hi={v.subtitleHi} />
                    </span>
                  )}
                  <span className="mt-0.5 block text-balance text-ink-soft">
                    <T en={v.address} hi={v.addressHi} />
                  </span>
                </>
              )}
            </dd>
          </div>
        </dl>

        <div className="mt-auto grid w-full grid-cols-2 gap-2 pt-6">
          <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-outline !gap-1.5 !px-2 !py-2.5 !text-[0.72rem] !tracking-[0.1em]">
            <Navigation className="h-4 w-4" aria-hidden="true" />
            <T en="Directions" hi="रास्ता देखें" />
          </a>
          <AddToCalendar items={[fromEvent(e, w)]} label={<T en="Calendar" hi="कैलेंडर" />} filename={`${e.id}.ics`} block compact dropUp />
        </div>
      </div>
    </Reveal>
  );
}

/* ---------------- shared bits of the other event layouts ---------------- */

function VenueLine({ e }: { e: WeddingEvent }) {
  const w = useWedding();
  const v = venueOf(w, e.venue);
  return (
    <span className="text-balance">
      <T en={v.address.startsWith(v.name) ? v.address : `${v.name}, ${v.address}`} hi={v.address.startsWith(v.name) ? v.addressHi : `${v.nameHi}, ${v.addressHi}`} />
    </span>
  );
}

function EventActions({ e, quiet = false }: { e: WeddingEvent; quiet?: boolean }) {
  const w = useWedding();
  const v = venueOf(w, e.venue);
  if (quiet)
    return (
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 font-display text-[0.68rem] uppercase tracking-[0.2em]">
        <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="border-b border-ink/30 pb-0.5 text-ink hover:border-ink">
          <T en="Directions" hi="रास्ता देखें" />
        </a>
        <AddToCalendar items={[fromEvent(e, w)]} label={<T en="Calendar" hi="कैलेंडर" />} filename={`${e.id}.ics`} compact dropUp />
      </div>
    );
  return (
    <div className="mt-5 grid grid-cols-2 gap-2">
      <a href={mapsDirectionsUrl(v)} target="_blank" rel="noopener noreferrer" className="btn-outline !gap-1.5 !px-2 !py-2.5 !text-[0.72rem] !tracking-[0.1em]">
        <Navigation className="h-4 w-4" aria-hidden="true" />
        <T en="Directions" hi="रास्ता देखें" />
      </a>
      <AddToCalendar items={[fromEvent(e, w)]} label={<T en="Calendar" hi="कैलेंडर" />} filename={`${e.id}.ics`} block compact dropUp />
    </div>
  );
}

function DateBlock({ e, className = "" }: { e: WeddingEvent; className?: string }) {
  const [d, month, year] = e.dateLabel.split(" ");
  return (
    <div className={`text-center ${className}`}>
      <span className="block font-display text-5xl font-light leading-none text-gold-deep">{d}</span>
      <span className="mt-1 block font-display text-[0.68rem] uppercase tracking-[0.2em] text-ink-soft">
        <T en={`${month} ${year}`} hi={`${e.dateLabelHi.split(" ")[1]} ${year}`} />
      </span>
      <span className="block font-display text-[0.68rem] uppercase tracking-[0.2em] text-maroon">
        <T en={e.day} hi={e.dayHi} />
      </span>
    </div>
  );
}

/** Haldi / Peacock: a vertical timeline, a round picture on the line for each event */
function EventTimeline() {
  const { events } = useWedding();
  const artOf = useEventArt();
  return (
    <div className="relative mx-auto max-w-4xl">
      <span aria-hidden="true" className="absolute bottom-6 left-[2.25rem] top-6 w-px bg-gradient-to-b from-transparent via-gold to-transparent md:left-1/2" />
      {events.map((e, i) => {
        const Icon = icons[e.icon];
        const right = i % 2 === 0;
        return (
          <Reveal key={e.id} delay={0.05} x={0} className="relative mb-10 grid grid-cols-[4.5rem_1fr] items-start gap-4 last:mb-0 md:grid-cols-[1fr_5.5rem_1fr] md:gap-8">
            {/* the picture on the line */}
            <div className={`relative z-10 flex h-[4.5rem] w-[4.5rem] items-center justify-center overflow-hidden rounded-full border-2 border-gold/70 bg-ivory shadow-card md:col-start-2 md:row-start-1 md:h-[5.5rem] md:w-[5.5rem]`}>
              <Art name={artOf(e.art)[0]} sizes="96px" className="h-[78%] w-auto object-contain" />
              <span className="absolute bottom-0 right-0 flex h-6 w-6 items-center justify-center rounded-full bg-maroon text-ivory shadow">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </div>
            {/* date on the other side (desktop) */}
            <DateBlock e={e} className={`hidden self-center md:block md:row-start-1 ${right ? "md:col-start-1 md:text-right" : "md:col-start-3 md:text-left"}`} />
            <div className={`ornate-card px-6 py-6 md:row-start-1 ${right ? "md:col-start-3" : "md:col-start-1"}`}>
              <p className="font-display text-[0.68rem] uppercase tracking-[0.2em] text-gold-deep md:hidden">
                <T en={`${e.day} · ${e.dateLabel}`} hi={`${e.dayHi} · ${e.dateLabelHi}`} />
              </p>
              <h3 className="mt-1 text-maroon">
                <T en={<span className="font-script text-3xl leading-tight">{e.title}</span>} hi={<span className="font-deva text-2xl">{e.hindi}</span>} />
              </h3>
              <p className="mt-2 font-serif text-lg leading-snug text-ink-soft">
                <T en={withHighlight(e.description, e.highlight)} hi={withHighlight(e.descriptionHi, e.highlightHi)} />
              </p>
              {e.time && (
                <p className="mt-3 flex items-start gap-2 font-serif text-base text-maroon">
                  <Clock className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                  <T en={e.time} hi={e.timeHi} />
                </p>
              )}
              <p className="mt-1 flex items-start gap-2 font-serif text-base text-ink">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                <VenueLine e={e} />
              </p>
              <EventActions e={e} />
            </div>
          </Reveal>
        );
      })}
    </div>
  );
}

/** Temple / Garden: wide tiles — the pictures on one side, the details on the other */
function EventTiles() {
  const { events } = useWedding();
  const artOf = useEventArt();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {events.map((e, i) => (
        <Reveal key={e.id} delay={0.05} className="ornate-card grid overflow-hidden md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className={`relative flex min-h-[13rem] items-end justify-center gap-1 px-4 pb-3 pt-6 ${i % 2 ? "md:order-2" : ""}`} style={{ background: `radial-gradient(90% 90% at 50% 75%, rgb(var(--c-ivory)) 0%, ${dayTint[e.art]} 100%)` }}>
            {artOf(e.art).map((a, _, all) => (
              <Art key={a} name={a} decorative={false} sizes="300px" className={`h-48 w-auto object-contain ${all.length > 1 ? "max-w-[48%]" : "max-w-[90%]"}`} />
            ))}
            <span className="absolute left-4 top-4 rounded-full border border-gold/50 bg-ivory/90 px-3 py-1 font-display text-[0.65rem] uppercase tracking-[0.18em] text-maroon">
              <T en={`Day ${i + 1}`} hi={`दिन ${i + 1}`} />
            </span>
          </div>
          <div className="flex flex-col justify-center px-6 py-7 sm:px-8">
            <p className="font-display text-[0.7rem] uppercase tracking-[0.2em] text-gold-deep">
              <T en={`${e.day} · ${e.dateLabel}`} hi={`${e.dayHi} · ${e.dateLabelHi}`} />
            </p>
            <h3 className="mt-1 text-maroon">
              <T en={<span className="font-script text-[2.1rem] leading-tight">{e.title}</span>} hi={<span className="font-deva text-2xl">{e.hindi}</span>} />
            </h3>
            <p className="mt-2 font-serif text-lg leading-snug text-ink-soft">
              <T en={withHighlight(e.description, e.highlight)} hi={withHighlight(e.descriptionHi, e.highlightHi)} />
            </p>
            <div className="mt-4 space-y-1 border-t border-gold/25 pt-4 font-serif text-base">
              {e.time && (
                <p className="flex items-start gap-2 text-maroon">
                  <Clock className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                  <T en={e.time} hi={e.timeHi} />
                </p>
              )}
              <p className="flex items-start gap-2 text-ink">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                <VenueLine e={e} />
              </p>
            </div>
            <EventActions e={e} />
          </div>
        </Reveal>
      ))}
    </div>
  );
}

/** Minimal: a clean list — date, title, time and place, separated by hairlines */
function EventList() {
  const { events } = useWedding();
  return (
    <div className="mx-auto max-w-3xl border-t border-gold/40">
      {events.map((e) => (
        <Reveal key={e.id} y={12} className="grid grid-cols-[5rem_1fr] gap-5 border-b border-gold/40 py-8 sm:grid-cols-[8rem_1fr] sm:gap-10">
          <div className="text-left">
            <span className="block font-serif text-5xl font-normal leading-none text-ink sm:text-6xl">{e.dateLabel.split(" ")[0]}</span>
            <span className="mt-2 block font-display text-[0.62rem] uppercase tracking-[0.25em] text-ink-soft">
              <T en={`${e.dateLabel.split(" ")[1].slice(0, 3)} · ${e.day.slice(0, 3)}`} hi={`${e.dateLabelHi.split(" ")[1]} · ${e.dayHi}`} />
            </span>
          </div>
          <div>
            <h3 className="font-serif text-2xl font-normal tracking-wide text-ink sm:text-3xl">
              <T en={e.title} hi={e.hindi} />
            </h3>
            <p className="mt-2 font-serif text-lg italic text-ink-soft">
              <T en={e.time} hi={e.timeHi} />{e.time && " · "}<VenueLine e={e} />
            </p>
            <EventActions e={e} quiet />
          </div>
        </Reveal>
      ))}
    </div>
  );
}

export default function Events() {
  const { art } = useTheme();
  const w = useWedding();
  const { events } = w;
  const n = events.length;
  return (
    <section id="events" aria-label="Wedding events" className="texture-jaali ornate-top relative isolate overflow-hidden bg-transparent pb-24 pt-10 sm:pb-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {art.garland && <Art name={art.garland} sizes="480px" className="mx-auto mb-2 h-auto w-[min(80vw,420px)]" />}
        <SectionHeading
          eyebrow={<T en="Wedding Celebrations" hi="विवाह समारोह" />}
          title={<T en="The Festivities" hi="शुभ कार्यक्रम" />}
          intro={
            n > 1 ? (
              <T en={`${countWord(n)} days of rituals, rhythm and togetherness. We would be honoured to celebrate each of them with you.`} hi={`रीति-रिवाज़, संगीत और अपनेपन के ${countWordHi(n)} दिन। हर पल आपके साथ मनाना हमारा सौभाग्य होगा।`} />
            ) : (
              <T en="A day of rituals, rhythm and togetherness. We would be honoured to celebrate it with you." hi="रीति-रिवाज़, संगीत और अपनेपन का दिन। इसे आपके साथ मनाना हमारा सौभाग्य होगा।" />
            )
          }
        />
        {art.layout.events === "timeline" && <EventTimeline />}
        {art.layout.events === "tiles" && <EventTiles />}
        {art.layout.events === "list" && <EventList />}
        {art.layout.events === "cards" && (
        <Slider
          grid="lg"
          ariaLabel="Wedding events"
          labels={events.map((e) => (
            <T key={e.id} en={`${shortDate(e)} · ${e.day.slice(0, 3)}`} hi={`${shortDateHi(e)} · ${e.dayHi}`} />
          ))}
        >
          {events.map((e, i) => (
            <EventCard key={e.id} e={e} i={i} />
          ))}
        </Slider>
        )}
        {n > 1 && (
          <Reveal className="relative mt-12 flex flex-col items-center gap-3 text-center lg:mt-16">
            <p className="font-serif italic text-ink-soft">
              <T en={`Add all ${countWord(n).toLowerCase()} celebrations at once`} hi={`सभी ${countWordHi(n)} कार्यक्रम एक साथ जोड़ें`} />
            </p>
            <AddToCalendar items={events.map((e) => fromEvent(e, w))} label={<T en="Add All Events" hi="सभी कार्यक्रम जोड़ें" />} variant="primary" filename={`${fileId(w)}-all-events.ics`} dropUp />
          </Reveal>
        )}
      </div>
    </section>
  );
}
