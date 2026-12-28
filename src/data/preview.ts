import type { Circle, Contact, Venue, Wedding } from "@/lib/types";
import { emptyEvent, paidOnline, weddingDate, type Order, type OrderEvent, type OrderPerson } from "@/lib/order";
import { demoInputs } from "./demos";
import { makeWedding, type EventInput, type Kind, type WeddingInput } from "./make";

/**
 * The order form's live preview: the customer's invitation as it stands right now.
 * - What they typed shows exactly as typed.
 * - Until they start on their own details, the chosen design's demo fills the page, so it never looks empty.
 * - Required things still empty (a name, a date, a venue) keep the demo's placeholder.
 */

/** "Haldi · Mehendi", "Shaadi", "Ring ceremony"… → the closest ready-made event (its picture & wording) */
export function kindFor(name: string): Kind | null {
  const n = name.toLowerCase();
  const has = (...w: string[]) => w.some((x) => n.includes(x));
  if (has("haldi") && has("mehendi", "mehndi")) return "haldi-mehendi";
  if (has("haldi", "pithi", "ubtan")) return "haldi";
  if (has("mehendi", "mehndi")) return "mehendi";
  if (has("ring", "sagai", "engagement", "roka") && has("sangeet")) return "ring-sangeet";
  if (has("sangeet", "cocktail", "dj night")) return "sangeet";
  if (has("ring", "sagai", "roka")) return "ring-sangeet";
  if (has("engagement")) return "engagement";
  if (has("nikah")) return "nikah";
  if (has("walima")) return "walima";
  if (has("muhurtham", "muhurtam")) return "muhurtham";
  if (has("nalangu")) return "nalangu";
  if (has("matrimony", "church")) return "holy-matrimony";
  if (has("rehearsal")) return "rehearsal-dinner";
  if (has("chooda", "choora")) return "chooda";
  if (has("jaggo")) return "jaggo";
  if (has("anand", "laavan", "lavan")) return "anand-karaj";
  if (has("reception", "dinner", "party")) return "reception";
  if (has("wedding", "vivah", "shaadi", "shadi", "phere", "lagan", "pheras")) return "wedding";
  return null;
}

const t = (s: string) => s.trim();
const lines = (s: string) =>
  s
    .split(/\n|,(?![^(]*\))/)
    .map(t)
    .filter(Boolean);
const HOMEY = /home|house|niwas|nivas|residence|bhawan|bhavan|ghar|kothi|villa|wada|haveli/i;

export function previewWedding(o: Order): Wedding {
  const d = demoInputs[o.theme] ?? demoInputs["royal-palace"];
  const lang: "hi" | "pa" | "en" = o.language === "en" ? "en" : o.language === "pa" ? "pa" : "hi";
  // the demo's हिंदी / ਪੰਜਾਬੀ only fits when the language is the same
  const keepHi = (d.lang ?? "hi") === lang;
  const dHi = (s: string | undefined) => (keepHi ? (s ?? "") : "");
  /** once they've typed a name, optional fields show what they typed (even nothing) instead of the demo */
  const started = !!(t(o.groom.name) || t(o.bride.name));

  const person = (p: OrderPerson, demo: WeddingInput["bride"]): WeddingInput["bride"] => {
    const name = t(p.name);
    const parents = [t(p.mother), t(p.father)].filter(Boolean).join(" & ");
    const city = t(p.city);
    return {
      name: name || demo.name,
      nameHi: name ? t(p.nameHi) || name : dHi(demo.nameHi) || demo.name,
      parents: started ? parents : demo.parents,
      parentsHi: started ? parents : dHi(demo.parentsHi) || demo.parents,
      address: started ? t(p.address) : demo.address,
      addressHi: started ? t(p.address) : dHi(demo.addressHi) || demo.address,
      city: city || demo.city,
    };
  };

  // venues: the ones they typed, plus the demo's for events still without one
  const venues: Venue[] = [];
  const venueFor = (e: OrderEvent, i: number): string => {
    const name = t(e.venue);
    if (!name && real) {
      const place = t(e.venueAddress) || t(o.bride.city) || t(o.groom.city) || d.city;
      if (!venues.some((v) => v.id === "later")) venues.push({ id: "later", name: "Venue to be announced", nameHi: lang === "pa" ? "ਸਥਾਨ ਜਲਦੀ ਦੱਸਿਆ ਜਾਵੇਗਾ" : lang === "hi" ? "स्थान शीघ्र सूचित किया जाएगा" : "Venue to be announced", short: "Venue", shortHi: "Venue", address: place, addressHi: place, mapsQuery: place, art: "modern_wedding_venue_glass_pavilion_terrace" });
      return "later";
    }
    if (!name) {
      const dv = d.venues.find((v) => v.id === (d.events.find((x) => t(e.name) && x.kind === kindFor(e.name)) ?? d.events[i] ?? d.events[d.events.length - 1]).venue) ?? d.venues[0];
      const id = `demo-${dv.id}`;
      if (!venues.some((v) => v.id === id)) venues.push({ ...dv, id, nameHi: dHi(dv.nameHi) || dv.name, shortHi: dHi(dv.shortHi) || dv.short, addressHi: dHi(dv.addressHi) || dv.address });
      return id;
    }
    const found = venues.find((v) => v.name.toLowerCase() === name.toLowerCase());
    if (found) return found.id;
    const place = t(e.venueAddress) || t(o.bride.city) || t(o.groom.city) || d.city;
    const id = `v${venues.length + 1}`;
    const short = name.split(/[,(]/)[0].trim().split(/\s+/).slice(0, 3).join(" ");
    venues.push({
      id,
      name,
      nameHi: name,
      short,
      shortHi: short,
      address: place,
      addressHi: place,
      mapsQuery: `${name}, ${place}`,
      art: HOMEY.test(name) ? "decorated_wedding_home" : "modern_wedding_venue_glass_pavilion_terrace",
    });
    return id;
  };

  // only the wedding date is known so far: the design's own events around that date, so the page still looks complete
  const wedding = weddingDate(o);
  const dMain = d.events.find((e) => ["wedding", "nikah", "anand-karaj", "holy-matrimony", "muhurtham"].includes(e.kind)) ?? d.events[d.events.length - 1];
  const shift = wedding ? Math.round((Date.parse(wedding) - Date.parse(dMain.date)) / 86_400_000) : 0;
  const moved = (date: string) => new Date(Date.parse(date) + shift * 86_400_000).toISOString().slice(0, 10);
  // after payment the customer fills in the events: from then on nothing made up, a skipped time or venue simply isn't there
  const real = paidOnline(o);
  const onlyDate = !real && o.events.length === 1 && !t(o.events[0].venue) && !o.events[0].time;
  const list = onlyDate ? d.events.map((e) => ({ ...emptyEvent(), date: moved(e.date) })) : o.events;

  const events: EventInput[] = list.map((e, i) => {
    const name = t(e.name);
    const de = (name && d.events.find((x) => x.kind === kindFor(name))) || d.events[i] || d.events[d.events.length - 1];
    const kind = name ? kindFor(name) : de.kind;
    return {
      kind: kind ?? "reception",
      date: e.date || de.date,
      start: e.time || (real && e.date ? "" : de.start),
      venue: venueFor(e, i),
      ...(name ? { title: name } : {}),
      ...(name && !kind ? { hindi: "", description: "Join us as the celebrations continue — your presence will make it truly special.", descriptionHi: "" } : {}),
      ...(t(e.note) ? { description: t(e.note), descriptionHi: t(e.note) } : {}),
    };
  });

  const contacts: Contact[] = started
    ? o.contacts.filter((c) => t(c.name) || t(c.phone)).map((c) => ({ name: t(c.name) || "Call us", nameHi: t(c.name) || "Call us", phone: c.phone.replace(/[^\d+]/g, "") }))
    : d.contacts.map((c) => ({ ...c, nameHi: dHi(c.nameHi) || c.name }));

  const circleLabels = (i: number, fallback: Omit<Circle, "names" | "namesHi">) => {
    const c = keepHi ? d.circles?.[i] : undefined;
    return c ? { english: c.english, englishHi: c.englishHi, hindi: c.hindi } : fallback;
  };
  const circles: Circle[] = started
    ? (
        [
          [o.welcome, circleLabels(0, { english: "Eager to Welcome You", englishHi: "आपके स्वागत को उत्सुक", hindi: "स्वागतोत्सुक" })],
          [o.elders, circleLabels(1, { english: "Awaiting Your Presence", englishHi: "आपके दर्शन के अभिलाषी", hindi: "दर्शनाभिलाषी" })],
          [o.affection, circleLabels(2, { english: "With Affection", englishHi: "स्नेह सहित", hindi: "स्नेहाकांक्षी" })],
        ] as const
      )
        .filter(([text]) => t(text))
        .map(([text, label]) => ({ ...label, names: lines(text), namesHi: lines(text) }))
    : (d.circles ?? []).map((c) => ({ ...c, namesHi: keepHi ? c.namesHi : c.names, englishHi: keepHi ? c.englishHi : c.english }));

  const hosts = started
    ? t(o.hosts)
      ? { names: t(o.hosts), namesHi: t(o.hosts), phone: o.contacts.find((c) => c.phone.replace(/\D/g, "").length >= 10)?.phone.replace(/[^\d+]/g, "") }
      : undefined
    : d.hosts && { ...d.hosts, namesHi: dHi(d.hosts.namesHi) || d.hosts.names };

  const grandparents = started
    ? t(o.grandparents)
      ? { names: t(o.grandparents), namesHi: t(o.grandparents), late: o.grandparentsLate, of: o.grandparentsOf }
      : undefined
    : d.grandparents && { ...d.grandparents, namesHi: dHi(d.grandparents.namesHi) || d.grandparents.names };

  const city = t(o.bride.city) || t(o.groom.city);
  const faith = o.invocation === "bismillah" ? "muslim" : o.invocation === "verse" ? "christian" : o.invocation === "ikonkar" ? "sikh" : o.invocation === "ganesh" ? "hindu" : d.faith;

  const w = makeWedding({
    slug: "preview",
    theme: o.theme,
    first: o.first,
    groom: person(o.groom, d.groom),
    bride: person(o.bride, d.bride),
    city: city || d.city,
    cityHi: city || dHi(d.cityHi) || d.city,
    invocation: o.invocation === "none" ? false : o.invocation,
    faith,
    lang,
    grandparents,
    hosts,
    circles,
    contacts,
    venues,
    events,
    tagline: d.tagline,
    taglineHi: keepHi ? d.taglineHi : undefined,
    music: d.music,
  });
  return { ...w, color: o.color };
}
