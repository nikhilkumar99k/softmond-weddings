import type { Circle, Contact, Para, ThemeId, Venue, Wedding, WeddingEvent } from "@/lib/types";

/**
 * Builds a complete Wedding from a short description — the same shape the order form collects.
 * Dates, weekdays, Hindi labels, event texts, story and hashtag are filled in automatically;
 * anything can still be overridden afterwards.
 */

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const MONTHS_HI = ["जनवरी", "फ़रवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_HI = ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"];
const MONTHS_PA = ["ਜਨਵਰੀ", "ਫ਼ਰਵਰੀ", "ਮਾਰਚ", "ਅਪ੍ਰੈਲ", "ਮਈ", "ਜੂਨ", "ਜੁਲਾਈ", "ਅਗਸਤ", "ਸਤੰਬਰ", "ਅਕਤੂਬਰ", "ਨਵੰਬਰ", "ਦਸੰਬਰ"];
const DAYS_PA = ["ਐਤਵਾਰ", "ਸੋਮਵਾਰ", "ਮੰਗਲਵਾਰ", "ਬੁੱਧਵਾਰ", "ਵੀਰਵਾਰ", "ਸ਼ੁੱਕਰਵਾਰ", "ਸ਼ਨਿੱਚਰਵਾਰ"];

/** "16:30" → ["4:30 PM onwards", "शाम 4:30 बजे से"] (or Punjabi "ਸ਼ਾਮ 4:30 ਵਜੇ ਤੋਂ") */
function timeLabels(hhmm: string, pa = false): [string, string] {
  if (!hhmm) return ["", ""];
  const [h, m] = hhmm.split(":").map(Number);
  const h12 = ((h + 11) % 12) + 1;
  const mm = String(m).padStart(2, "0");
  const en = `${h12}:${mm} ${h < 12 ? "AM" : "PM"} onwards`;
  if (pa) return [en, `${h < 12 ? "ਸਵੇਰੇ" : h < 16 ? "ਦੁਪਹਿਰ" : h < 20 ? "ਸ਼ਾਮ" : "ਰਾਤ"} ${h12}:${mm} ਵਜੇ ਤੋਂ`];
  const part = h < 12 ? "सुबह" : h < 16 ? "दोपहर" : h < 20 ? "शाम" : "रात";
  return [en, `${part} ${h12}:${mm} बजे से`];
}

export type Kind =
  | "haldi" | "mehendi" | "haldi-mehendi" | "sangeet" | "ring-sangeet" | "reception" | "wedding"
  | "nikah" | "walima" | "muhurtham" | "nalangu"
  | "holy-matrimony" | "rehearsal-dinner" | "engagement"
  | "chooda" | "jaggo" | "anand-karaj";

const KINDS: Record<Kind, Pick<WeddingEvent, "title" | "hindi" | "description" | "descriptionHi" | "art" | "icon"> & { highlight?: string; highlightHi?: string }> = {
  haldi: {
    title: "Haldi",
    hindi: "हल्दी",
    description: "A sunny morning of turmeric blessings, laughter and family close at hand — the festivities begin.",
    descriptionHi: "हल्दी के आशीर्वाद, हँसी-ठिठोली और अपनों के साथ सुनहरी सुबह — उत्सव की शुरुआत।",
    art: "haldi",
    icon: "flower",
  },
  mehendi: {
    title: "Mehendi",
    hindi: "मेहंदी",
    description: "Henna, songs and stories — an afternoon of colour with the people we love most.",
    descriptionHi: "मेहंदी, गीत और किस्से — अपनों के साथ रंगों से भरी एक दोपहर।",
    art: "haldi",
    icon: "flower",
  },
  "haldi-mehendi": {
    title: "Haldi · Mehendi",
    hindi: "हल्दी · मेहंदी",
    description: "A sunny morning of turmeric blessings, followed by henna, laughter and family close at hand — the festivities begin.",
    descriptionHi: "हल्दी के आशीर्वाद से भरी सुनहरी सुबह, फिर मेहंदी, हँसी-ठिठोली और अपनों का साथ — उत्सव की शुरुआत।",
    art: "haldi",
    icon: "flower",
  },
  sangeet: {
    title: "Sangeet",
    hindi: "संगीत संध्या",
    description: "An evening of music, dance and dhol — bring your best moves for the sangeet and dance performances.",
    descriptionHi: "संगीत, नृत्य और ढोल की शाम — संगीत और डांस परफ़ॉर्मेंस के लिए अपने सबसे अच्छे मूव्स लेकर आइए।",
    highlight: "sangeet and dance performances",
    highlightHi: "संगीत और डांस परफ़ॉर्मेंस",
    art: "rings",
    icon: "rings",
  },
  "ring-sangeet": {
    title: "Ring Ceremony",
    hindi: "रिंग सेरेमनी",
    description: "Rings are exchanged before both families — then the dance floor opens! Bring your best moves for an evening of sangeet and dance performances.",
    descriptionHi: "दोनों परिवारों के सामने अंगूठियों का आदान-प्रदान — और फिर डांस फ़्लोर तैयार! संगीत और डांस परफ़ॉर्मेंस की शाम के लिए अपने सबसे अच्छे मूव्स लेकर आइए।",
    highlight: "sangeet and dance performances",
    highlightHi: "संगीत और डांस परफ़ॉर्मेंस",
    art: "rings",
    icon: "rings",
  },
  reception: {
    title: "Reception",
    hindi: "स्वागत समारोह",
    description: "Dinner, music and blessings as we welcome the newly-weds — an evening to celebrate together.",
    descriptionHi: "भोज, संगीत और आशीर्वाद के साथ नवदंपति का स्वागत — साथ मिलकर उत्सव मनाने की शाम।",
    art: "rings",
    icon: "rings",
  },
  nikah: {
    title: "Nikah",
    hindi: "निकाह",
    description: "In the presence of family and elders, {A} and {B} say Qubool Hai and begin their life together. Your duas make the day complete.",
    descriptionHi: "परिवार और बड़ों की उपस्थिति में {A} और {B} क़ुबूल है कहकर नई ज़िंदगी की शुरुआत करेंगे। आपकी दुआएँ इस दिन को मुकम्मल करेंगी।",
    art: "vivah",
    icon: "flame",
  },
  walima: {
    title: "Walima",
    hindi: "वलीमा",
    description: "A warm dinner to celebrate the newly-weds — come share the joy, the food and the blessings.",
    descriptionHi: "नवदंपति के स्वागत में दावत — खुशियाँ, खाना और दुआएँ साथ बाँटने आइए।",
    art: "rings",
    icon: "rings",
  },
  muhurtham: {
    title: "Muhurtham",
    hindi: "मुहूर्तम",
    description: "At the auspicious hour, to the sound of the nadaswaram, {A} ties the thaali and {B} begins a new life with him.",
    descriptionHi: "शुभ मुहूर्त में, नादस्वरम की धुन के साथ, {A} थाली बाँधेंगे और {B} के साथ नया जीवन आरंभ होगा।",
    art: "vivah",
    icon: "flame",
  },
  nalangu: {
    title: "Nalangu",
    hindi: "नलंगु",
    description: "Turmeric, kolam and playful games between the families — a joyful evening before the big day.",
    descriptionHi: "हल्दी, कोलम और दोनों परिवारों के मज़ेदार खेल — शुभ दिन से पहले खुशियों भरी शाम।",
    art: "haldi",
    icon: "flower",
  },
  "holy-matrimony": {
    title: "Holy Matrimony",
    hindi: "",
    description: "Before God, family and friends, {A} and {B} exchange their vows and rings. We would be honoured to have you witness it.",
    descriptionHi: "",
    art: "vivah",
    icon: "rings",
  },
  "rehearsal-dinner": {
    title: "Rehearsal Dinner",
    hindi: "",
    description: "An easy evening with the people closest to us — good food, toasts and a few stories before the big day.",
    descriptionHi: "",
    art: "haldi",
    icon: "flower",
  },
  engagement: {
    title: "Engagement & Cocktails",
    hindi: "",
    description: "A ring, a toast and an evening of music — come celebrate the promise with us.",
    descriptionHi: "",
    art: "rings",
    icon: "rings",
  },
  chooda: {
    title: "Chooda & Kaleera",
    hindi: "ਚੂੜਾ ਤੇ ਕਲੀਰੇ",
    description: "Mama ji brings the bride her red chooda, and her friends tie on the golden kaleeras — a morning of giggles and blessings.",
    descriptionHi: "ਮਾਮਾ ਜੀ ਲਾੜੀ ਲਈ ਲਾਲ ਚੂੜਾ ਲਿਆਉਂਦੇ ਹਨ ਤੇ ਸਹੇਲੀਆਂ ਸੁਨਹਿਰੀ ਕਲੀਰੇ ਬੰਨ੍ਹਦੀਆਂ ਹਨ — ਹਾਸਿਆਂ ਤੇ ਅਸੀਸਾਂ ਭਰੀ ਸਵੇਰ।",
    art: "haldi",
    icon: "flower",
  },
  jaggo: {
    title: "Jaggo Night",
    hindi: "ਜਾਗੋ",
    description: "A glowing jaggo, the dhol and boliyan through the night — the whole family dances till the sun comes up.",
    descriptionHi: "ਸਿਰ 'ਤੇ ਜਗਦੀ ਜਾਗੋ, ਢੋਲ ਤੇ ਬੋਲੀਆਂ — ਸਾਰਾ ਪਰਿਵਾਰ ਸਾਰੀ ਰਾਤ ਨੱਚੇਗਾ।",
    highlight: "the dhol and boliyan",
    highlightHi: "ਢੋਲ ਤੇ ਬੋਲੀਆਂ",
    art: "rings",
    icon: "rings",
  },
  "anand-karaj": {
    title: "Anand Karaj",
    hindi: "ਅਨੰਦ ਕਾਰਜ",
    description: "In the presence of Sri Guru Granth Sahib Ji, {A} and {B} take the four laavan and begin their life together.",
    descriptionHi: "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੀ ਹਜ਼ੂਰੀ ਵਿੱਚ {A} ਤੇ {B} ਚਾਰ ਲਾਵਾਂ ਲੈ ਕੇ ਨਵੀਂ ਜ਼ਿੰਦਗੀ ਦੀ ਸ਼ੁਰੂਆਤ ਕਰਨਗੇ।",
    art: "vivah",
    icon: "flower",
  },
  wedding: {
    title: "Wedding Ceremony",
    hindi: "शुभ विवाह",
    description: "Under the mandap, before the sacred fire, {A} and {B} begin their journey together. Your blessings complete the day.",
    descriptionHi: "मंडप के नीचे, पवित्र अग्नि के साक्षी में {A} और {B} अपने नए जीवन की शुरुआत करेंगे। आपका आशीर्वाद इस दिन को पूर्ण करेगा।",
    art: "vivah",
    icon: "flame",
  },
};

/** Punjabi wording for the shared ceremonies (Punjabi invitations) */
const KINDS_PA: Partial<Record<Kind, { hindi: string; descriptionHi: string; highlightHi?: string }>> = {
  mehendi: { hindi: "ਮਹਿੰਦੀ", descriptionHi: "ਮਹਿੰਦੀ, ਗੀਤ ਤੇ ਗੱਲਾਂ — ਆਪਣਿਆਂ ਨਾਲ ਰੰਗਾਂ ਭਰੀ ਦੁਪਹਿਰ।" },
  sangeet: { hindi: "ਸੰਗੀਤ", descriptionHi: "ਢੋਲ, ਗਿੱਧਾ ਤੇ ਭੰਗੜਾ — ਸੰਗੀਤ ਤੇ ਡਾਂਸ ਦੀ ਸ਼ਾਮ ਲਈ ਆਪਣੇ ਸਭ ਤੋਂ ਵਧੀਆ ਮੂਵਜ਼ ਲੈ ਕੇ ਆਓ।", highlightHi: "ਸੰਗੀਤ ਤੇ ਡਾਂਸ" },
  wedding: { hindi: "ਸ਼ੁਭ ਵਿਆਹ", descriptionHi: "ਮੰਡਪ ਹੇਠਾਂ, ਪਵਿੱਤਰ ਅਗਨੀ ਦੀ ਗਵਾਹੀ ਵਿੱਚ {A} ਤੇ {B} ਫੇਰੇ ਲੈ ਕੇ ਨਵੀਂ ਜ਼ਿੰਦਗੀ ਸ਼ੁਰੂ ਕਰਨਗੇ। ਤੁਹਾਡੀਆਂ ਅਸੀਸਾਂ ਨਾਲ ਇਹ ਦਿਨ ਪੂਰਾ ਹੋਵੇਗਾ।" },
  reception: { hindi: "ਰਿਸੈਪਸ਼ਨ", descriptionHi: "ਖਾਣਾ, ਸੰਗੀਤ ਤੇ ਅਸੀਸਾਂ — ਨਵੀਂ ਜੋੜੀ ਦੇ ਸਵਾਗਤ ਵਿੱਚ ਇਕੱਠੇ ਜਸ਼ਨ ਮਨਾਉਣ ਦੀ ਸ਼ਾਮ।" },
};

export type EventInput = { kind: Kind; date: string; start: string; venue: string; title?: string; hindi?: string; description?: string; descriptionHi?: string };

export type WeddingInput = {
  slug: string;
  theme: ThemeId;
  first: "bride" | "groom";
  bride: { name: string; nameHi: string; parents: string; parentsHi: string; address: string; addressHi: string; city: string };
  groom: { name: string; nameHi: string; parents: string; parentsHi: string; address: string; addressHi: string; city: string };
  city: string;
  cityHi: string;
  /** "ganesh" (default), "bismillah", "verse" (1 Corinthians 13), "ikonkar" (ੴ), or false for none */
  invocation?: boolean | "ganesh" | "bismillah" | "verse" | "ikonkar";
  /** changes the story wording (seven steps / qubool hai / I do / four laavan) */
  faith?: "hindu" | "muslim" | "christian" | "sikh";
  /** second language: "hi" Hindi (default), "pa" Punjabi — then every …Hi field is written in Punjabi — or "en" for English only */
  lang?: "hi" | "pa" | "en";
  grandparents?: { names: string; namesHi: string; late: boolean; of: "bride" | "groom" };
  hosts?: { names: string; namesHi: string; phone?: string };
  circles?: Circle[];
  contacts: Contact[];
  venues: Venue[];
  events: EventInput[];
  tagline?: string;
  taglineHi?: string;
  music?: string;
};

const GANESH = { title: "॥ श्री गणेशाय नमः ॥", shloka: ["वक्रतुण्ड महाकाय, सूर्यकोटि समप्रभः।", "निर्विघ्नं कुरु मे देव, सर्वकार्येषु सर्वदा॥"] };
const VERSE = { title: "Love is patient, love is kind.", shloka: ["1 Corinthians 13:4"], art: "cross_olive_wreath_gold" };
const IKONKAR = { title: "ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ ॥", shloka: ["ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖ਼ਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫ਼ਤਿਹ ॥"], art: null };
const BISMILLAH = { title: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ", shloka: ["In the name of Allah, the Most Gracious, the Most Merciful"], art: "mughal_fanoos_crescent_cream" };

export function makeWedding(i: WeddingInput): Wedding {
  const [A, B] = i.first === "bride" ? [i.bride, i.groom] : [i.groom, i.bride];
  const pa = i.lang === "pa";
  /** the second-language text: Hindi, or Punjabi on Punjabi invitations */
  const L = (hi: string, pun: string) => (pa ? pun : hi);

  const events: WeddingEvent[] = i.events.map((e, n) => {
    const k = { ...KINDS[e.kind], ...(pa ? KINDS_PA[e.kind] : undefined) };
    const d = new Date(`${e.date}T12:00:00Z`);
    const [day, month, year] = [d.getUTCDate(), d.getUTCMonth(), d.getUTCFullYear()];
    const [time, timeHi] = timeLabels(e.start, pa);
    const fill = (s: string, hi = false) => s.replace("{A}", hi ? A.nameHi : A.name).replace("{B}", hi ? B.nameHi : B.name);
    return {
      id: `${e.kind}-${n + 1}`,
      date: e.date,
      dateLabel: `${day} ${MONTHS[month]} ${year}`,
      dateLabelHi: `${day} ${(pa ? MONTHS_PA : MONTHS_HI)[month]} ${year}`,
      day: DAYS[d.getUTCDay()],
      dayHi: (pa ? DAYS_PA : DAYS_HI)[d.getUTCDay()],
      title: e.title ?? k.title,
      hindi: e.hindi ?? k.hindi,
      description: fill(e.description ?? k.description),
      descriptionHi: fill(e.descriptionHi ?? k.descriptionHi, true),
      highlight: e.description ? undefined : k.highlight,
      highlightHi: e.descriptionHi ? undefined : k.highlightHi,
      time,
      timeHi,
      start: e.start,
      venue: e.venue,
      art: k.art,
      icon: k.icon,
    };
  });
  const main = events.find((e) => e.art === "vivah") ?? events[events.length - 1];

  const gp = i.grandparents;
  const child = gp ? (gp.of === "bride" ? i.bride : i.groom) : null;
  const other = gp ? (gp.of === "bride" ? i.groom : i.bride) : null;
  const [gp1, gp2] = gp ? gp.names.split(" & ") : ["", ""];
  const [gpHi1, gpHi2] = gp ? gp.namesHi.split(/ एवं | ਅਤੇ /) : ["", ""];
  const story: Para[] = [
    {
      en: "Some journeys are written long before they begin — in the prayers of grandparents and the hopes of two families.",
      hi: L("कुछ रिश्ते शुरू होने से बहुत पहले ही लिखे जाते हैं — बड़ों की प्रार्थनाओं और दो परिवारों की आशाओं में।", "ਕੁਝ ਰਿਸ਼ਤੇ ਸ਼ੁਰੂ ਹੋਣ ਤੋਂ ਬਹੁਤ ਪਹਿਲਾਂ ਹੀ ਲਿਖੇ ਜਾਂਦੇ ਹਨ — ਵੱਡਿਆਂ ਦੀਆਂ ਅਰਦਾਸਾਂ ਤੇ ਦੋ ਪਰਿਵਾਰਾਂ ਦੀਆਂ ਉਮੀਦਾਂ ਵਿੱਚ।"),
    },
    gp && child && other
      ? {
          en: `With the ${gp.late ? "heavenly " : ""}blessings of **${gp1}${gp2 ? " &" : ""}**${gp2 ? ` **${gp2}**` : ""}, their beloved ${gp.of === "bride" ? "granddaughter" : "grandson"} **${child.name}** begins a new journey with **${other.name}**.`,
          hi: L(
            `**${gpHi1}**${gpHi2 ? ` एवं **${gpHi2}**` : ""} के आशीर्वाद से, उनके प्रिय ${gp.of === "bride" ? "पौत्री" : "पौत्र"} **${child.nameHi}**, **${other.nameHi}** के साथ जीवन की नई यात्रा आरंभ कर ${gp.of === "bride" ? "रही" : "रहे"} हैं।`,
            `**${gpHi1}**${gpHi2 ? ` ਅਤੇ **${gpHi2}**` : ""} ਦੀਆਂ ਅਸੀਸਾਂ ਨਾਲ, ਉਨ੍ਹਾਂ ਦ${gp.of === "bride" ? "ੀ ਪਿਆਰੀ ਪੋਤੀ" : "ਾ ਪਿਆਰਾ ਪੋਤਾ"} **${child.nameHi}**, **${other.nameHi}** ਨਾਲ ਜ਼ਿੰਦਗੀ ਦਾ ਨਵਾਂ ਸਫ਼ਰ ਸ਼ੁਰੂ ਕਰ ਰਹ${gp.of === "bride" ? "ੀ" : "ੇ"} ਹਨ।`,
          ),
        }
      : {
          en: `With the blessings of both families, **${A.name}** and **${B.name}** begin a new journey together.`,
          hi: L(`दोनों परिवारों के आशीर्वाद से, **${A.nameHi}** और **${B.nameHi}** जीवन की नई यात्रा आरंभ कर रहे हैं।`, `ਦੋਵਾਂ ਪਰਿਵਾਰਾਂ ਦੀਆਂ ਅਸੀਸਾਂ ਨਾਲ, **${A.nameHi}** ਤੇ **${B.nameHi}** ਜ਼ਿੰਦਗੀ ਦਾ ਨਵਾਂ ਸਫ਼ਰ ਸ਼ੁਰੂ ਕਰ ਰਹੇ ਹਨ।`),
        },
    i.faith === "muslim"
      ? { en: "As they say Qubool Hai before family and friends, your presence and duas will make this beginning complete.", hi: "परिवार और दोस्तों के सामने क़ुबूल है कहते हुए, आपकी मौजूदगी और दुआएँ इस नई शुरुआत को मुकम्मल करेंगी।" }
      : i.faith === "christian"
        ? { en: "As they say “I do” before God, family and friends, your presence will make this beginning complete.", hi: "" }
        : i.faith === "sikh"
          ? { en: "As they take the four laavan around Sri Guru Granth Sahib Ji, your presence and ardaas will make this beginning complete.", hi: "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੁਆਲੇ ਚਾਰ ਲਾਵਾਂ ਦੇ ਇਸ ਸ਼ੁਭ ਮੌਕੇ 'ਤੇ ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ਤੇ ਅਰਦਾਸ ਇਸ ਨਵੀਂ ਸ਼ੁਰੂਆਤ ਨੂੰ ਪੂਰਾ ਕਰੇਗੀ।" }
          : { en: "As they take their seven sacred steps together, your presence will make this beginning complete.", hi: L("सात पवित्र फेरों के इस शुभ अवसर पर आपकी उपस्थिति इस नई शुरुआत को पूर्ण करेगी।", "ਸੱਤ ਪਵਿੱਤਰ ਫੇਰਿਆਂ ਦੇ ਇਸ ਸ਼ੁਭ ਮੌਕੇ 'ਤੇ ਤੁਹਾਡੀ ਹਾਜ਼ਰੀ ਇਸ ਨਵੀਂ ਸ਼ੁਰੂਆਤ ਨੂੰ ਪੂਰਾ ਕਰੇਗੀ।") },
  ];

  const sameCity = i.bride.city === i.groom.city;
  const pillars = [
    { title: "Blessings", hindi: L("आशीर्वाद", "ਅਸੀਸਾਂ"), text: "Every beginning rests on the love of those who came before us.", textHi: L("हर नई शुरुआत बड़ों के प्रेम और आशीर्वाद पर टिकी होती है।", "ਹਰ ਨਵੀਂ ਸ਼ੁਰੂਆਤ ਵੱਡਿਆਂ ਦੇ ਪਿਆਰ ਤੇ ਅਸੀਸਾਂ 'ਤੇ ਟਿਕੀ ਹੁੰਦੀ ਹੈ।") },
    {
      title: "Two Families",
      hindi: L("परिवार", "ਪਰਿਵਾਰ"),
      text: sameCity ? `Two families of ${i.bride.city}, now joined by a single celebration.` : `${i.bride.city} and ${i.groom.city}, two homes now joined by a single celebration.`,
      textHi: sameCity ? L("एक ही शहर के दो परिवार, अब एक ही उत्सव में बंधे।", "ਇੱਕੋ ਸ਼ਹਿਰ ਦੇ ਦੋ ਪਰਿਵਾਰ, ਹੁਣ ਇੱਕੋ ਜਸ਼ਨ ਵਿੱਚ ਬੱਝੇ।") : L("दो शहर, दो घर — अब एक ही उत्सव में बंधे।", "ਦੋ ਸ਼ਹਿਰ, ਦੋ ਘਰ — ਹੁਣ ਇੱਕੋ ਜਸ਼ਨ ਵਿੱਚ ਬੱਝੇ।"),
    },
    i.faith === "muslim"
      ? { title: "Qubool Hai", hindi: "क़ुबूल है", text: "Three words said with all their hearts, and a lifetime begins.", textHi: "दिल से कहे तीन शब्द, और एक नई ज़िंदगी की शुरुआत।" }
      : i.faith === "christian"
        ? { title: "I Do", hindi: "", text: "Two simple words, and a promise for a lifetime.", textHi: "" }
        : i.faith === "sikh"
          ? { title: "Four Laavan", hindi: "ਚਾਰ ਲਾਵਾਂ", text: "Four sacred rounds — four blessings for the life ahead.", textHi: "ਚਾਰ ਪਵਿੱਤਰ ਲਾਵਾਂ — ਅੱਗੇ ਦੀ ਜ਼ਿੰਦਗੀ ਲਈ ਚਾਰ ਅਸੀਸਾਂ।" }
          : { title: "Seven Steps", hindi: L("सप्तपदी", "ਸੱਤ ਫੇਰੇ"), text: "Seven sacred vows taken around the fire, one step at a time.", textHi: L("पवित्र अग्नि के चारों ओर सात फेरे, सात वचन।", "ਪਵਿੱਤਰ ਅਗਨੀ ਦੁਆਲੇ ਸੱਤ ਫੇਰੇ, ਸੱਤ ਵਚਨ।") },
  ];

  return {
    slug: i.slug,
    theme: i.theme,
    couple: {
      bride: i.bride.name,
      groom: i.groom.name,
      brideHi: i.bride.nameHi,
      groomHi: i.groom.nameHi,
      first: i.first,
      tagline: i.tagline ?? "Two Hearts, One Beautiful Journey",
      taglineHi: i.taglineHi ?? L("दो दिल, एक सुंदर सफ़र", "ਦੋ ਦਿਲ, ਇੱਕ ਸੋਹਣਾ ਸਫ਼ਰ"),
    },
    hashtag: `#${A.name.split(" ")[0]}Weds${B.name.split(" ")[0]}`,
    weddingDateISO: `${main.date}T${main.start || "00:00"}:00+05:30`,
    mainEvent: main.id,
    city: i.city,
    cityHi: i.cityHi,
    second: i.lang === "en" ? null : pa ? "pa" : undefined,
    invocation: i.invocation === false ? null : i.invocation === "bismillah" ? BISMILLAH : i.invocation === "verse" ? VERSE : i.invocation === "ikonkar" ? IKONKAR : GANESH,
    family: {
      grandparents: gp?.names,
      grandparentsHi: gp?.namesHi,
      bride: { ...i.bride, relation: "Daughter of", relationHi: L("सुपुत्री", "ਸਪੁੱਤਰੀ") },
      groom: { ...i.groom, relation: "Son of", relationHi: L("सुपुत्र", "ਸਪੁੱਤਰ") },
      hosts: i.hosts ? { english: "Lovingly Invited by", hindi: L("सप्रेम आमंत्रक", "ਸੱਦਾ ਦੇਣ ਵਾਲੇ"), ...i.hosts } : undefined,
      circles: i.circles ?? [],
    },
    story,
    pillars,
    contacts: i.contacts,
    venues: i.venues,
    events,
    closingMessage: "Your gracious presence and blessings will make this occasion truly special.",
    closingMessageHi: L("आपकी गरिमामयी उपस्थिति एवं आशीर्वाद इस शुभ अवसर को और भी विशेष बना देंगे।", "ਆਪ ਜੀ ਦੀ ਹਾਜ਼ਰੀ ਤੇ ਅਸੀਸਾਂ ਇਸ ਸ਼ੁਭ ਮੌਕੇ ਨੂੰ ਹੋਰ ਵੀ ਖ਼ਾਸ ਬਣਾ ਦੇਣਗੀਆਂ।"),
    music: i.music,
  };
}
