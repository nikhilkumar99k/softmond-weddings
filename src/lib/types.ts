/**
 * Everything an invitation needs. One `Wedding` object = one couple's site.
 * Every "…Hi" field is the Hindi version; leave it "" and the English shows in Hindi mode too.
 */

export type ThemeId =
  | "royal-palace"
  | "rose-velvet"
  | "crimson-stage"
  | "varmala"
  | "haldi-marigold"
  | "south-temple"
  | "kerala"
  | "nikah"
  | "midnight-soiree"
  | "heirloom"
  | "royal-peacock"
  | "garden-pastel"
  | "destination"
  | "minimal-ivory"
  | "first-dance"
  | "radha-krishna"
  | "ram-sita"
  | "shiv-parvati"
  | "mandir"
  | "royal-rajasthan"
  | "ruby-hour"
  | "sacred-mandir"
  | "enchanted-forest"
  | "ivory-palace"
  | "midnight-royal"
  | "cherry-blossom"
  | "road-to-forever"
  | "mehfil"
  | "qubool-hai"
  | "shab-e-noor"
  | "chapel"
  | "ever-after"
  | "cathedral"
  | "phulkari"
  | "kaleera";

export type Person = {
  name: string;
  nameHi: string;
  /** "Daughter of" / "Son of" */
  relation: string;
  relationHi: string;
  /** "Smt. A & Shri B" — split on " & " / " एवं " into two lines */
  parents: string;
  parentsHi: string;
  address: string;
  addressHi: string;
  /** short place name, e.g. "Jaipur" */
  city: string;
};

export type Venue = {
  id: string;
  name: string;
  nameHi: string;
  /** short label for tabs, e.g. "Rambagh" */
  short: string;
  shortHi: string;
  subtitle?: string;
  subtitleHi?: string;
  address: string;
  addressHi: string;
  /** Google Maps search text or "lat,lng" */
  mapsQuery: string;
  /** illustration shown on the venue card (an art name from Art.tsx) */
  art: string;
  /** optional logo art name */
  logo?: string;
};

export type WeddingEvent = {
  id: string;
  /** yyyy-mm-dd (IST) */
  date: string;
  /** "25 February 2027" */
  dateLabel: string;
  dateLabelHi: string;
  day: string;
  dayHi: string;
  title: string;
  hindi: string;
  description: string;
  descriptionHi: string;
  /** words in the description to show in colour */
  highlight?: string;
  highlightHi?: string;
  time: string;
  timeHi: string;
  /** 24h start, "HH:MM", for calendar entries; empty when the time isn't given, and then only the date shows */
  start: string;
  venue: string;
  /** which pair of illustrations the card shows */
  art: "haldi" | "rings" | "vivah";
  icon: "flower" | "rings" | "flame";
};

export type Circle = { english: string; englishHi: string; hindi: string; names: string[]; namesHi: string[]; phone?: string };
export type Contact = { name: string; nameHi: string; phone: string };
export type Para = { en: string; hi: string };

export type Wedding = {
  /** URL path: /demo/<theme> for demos, /<slug> for couples */
  slug: string;
  theme: ThemeId;
  /** colour option of the theme (see src/lib/themes.ts); empty = the theme's default */
  color?: string;
  /** second language beside English: "hi" Hindi (default), "pa" Punjabi in Gurmukhi (the …Hi fields hold Punjabi), null = English only */
  second?: "hi" | "pa" | null;
  couple: {
    bride: string;
    groom: string;
    brideHi: string;
    groomHi: string;
    /** whose name comes first everywhere ("A weds B") */
    first: "bride" | "groom";
    tagline: string;
    taglineHi: string;
  };
  /** e.g. "#RohanWedsAnanya" — the word "Weds" is drawn in script */
  hashtag: string;
  /** main ceremony start, with offset: "2027-02-27T18:30:00+05:30" (drives the countdown) */
  weddingDateISO: string;
  /** id of the main ceremony in `events` (hero, countdown, gate) */
  mainEvent: string;
  city: string;
  cityHi: string;
  /** the blessing at the top; `art` = its small picture (default Ganesha, null = none) */
  invocation: { title: string; shloka: string[]; art?: string | null } | null;
  family: {
    grandparents?: string;
    grandparentsHi?: string;
    bride: Person;
    groom: Person;
    hosts?: { english: string; hindi: string; names: string; namesHi: string; phone?: string };
    circles: Circle[];
  };
  /** Story section: wrap names in **double stars** to colour them */
  story: Para[];
  pillars: { title: string; hindi: string; text: string; textHi: string }[];
  contacts: Contact[];
  venues: Venue[];
  events: WeddingEvent[];
  closingMessage: string;
  closingMessageHi: string;
  /** background song in /public (e.g. "/audio/rohan-ananya.m4a"); without one, a soft generated tanpura plays */
  music?: string;
};
