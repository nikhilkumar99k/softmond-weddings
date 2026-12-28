import { BUSINESS, inr } from "@/lib/site";

/**
 * One landing page per kind of wedding, at /designs/<slug>/ — each answers what people actually search for
 * ("Hindu wedding invitation", "Nikah invitation online", "wedding invitation for WhatsApp"…) with its own words,
 * its own designs and its own questions. Linked from the home page's ceremony tiles, the footer and the sitemap.
 */

export type Ceremony = {
  slug: string;
  /** which designs to show: the gallery tag; null = every design */
  tag: string | null;
  /** short name for links ("Hindu") */
  label: string;
  /** browser tab and Google result title (under ~60 characters) */
  title: string;
  /** Google result text (under ~160 characters) */
  description: string;
  eyebrow: string;
  h1: string;
  /** the same in Hindi / the ceremony's own script, shown under the heading */
  native?: string;
  intro: string[];
  /** what this kind of invitation includes */
  points: { title: string; text: string }[];
  faq: { q: string; a: string }[];
  keywords: string[];
};

const price = inr(BUSINESS.priceSite);
const days = BUSINESS.deliveryDays;

export const ceremonies: Ceremony[] = [
  {
    slug: "hindu-wedding-invitation",
    tag: "Hindu",
    label: "Hindu",
    title: "Hindu Wedding Invitation Website & E-Invite | Softmond",
    description: `Hindu wedding invitation website with Ganesh invocation, Haldi, Mehendi, Sangeet & Vivah events, maps and music, in English + हिंदी. ${price}, ready in ${days} days.`,
    eyebrow: "Hindu wedding invitations",
    h1: "Hindu wedding invitation website",
    native: "शादी का निमंत्रण — ऑनलाइन, एक लिंक में",
    intro: [
      "A Hindu wedding is many days of rituals, and your invitation should hold all of them. Each of our Hindu designs opens with Shri Ganesh — palace doors, velvet curtains or a wax seal — and then shows every function in order: Haldi, Mehendi, Sangeet, Tilak, Baraat, Vivah and the reception, each with its own time, venue and Google Maps directions.",
      "Guests read it in English or हिंदी with one tap, see both families and the names of grandparents, hear shehnai music, and watch a live countdown to the muhurat. You share one link on WhatsApp — no PDF, no app, and it works on every phone.",
    ],
    points: [
      { title: "Shri Ganesh & shlok", text: "॥ श्री गणेशाय नमः ॥ and Vakratunda shlok at the top, in Devanagari." },
      { title: "Every function", text: "Haldi, Mehendi, Sangeet, Baraat, Vivah, Reception — with time, venue and map." },
      { title: "English + हिंदी", text: "One tap switches the whole invitation to Hindi: names, dates, events, families." },
      { title: "Family & blessings", text: "Parents, grandparents (with blessings), hosts and ‘Eager to welcome’ circles." },
    ],
    faq: [
      { q: "Can the invitation be fully in Hindi?", a: "Yes. Every Hindu design has an English ⇄ हिंदी switch, and you can choose which language opens first. Names, events, family names and addresses are all written in Devanagari for the Hindi version." },
      { q: "Can I add Haldi, Mehendi and Sangeet separately?", a: "Yes — add as many functions as you have. Each one gets its own date, time, venue, map, description and an ‘Add to calendar’ button." },
      { q: "Is there music?", a: "Yes. Hindu designs play soft wedding music when the guest opens the invitation, and there is a mute button." },
      { q: `How much does a Hindu wedding invitation website cost?`, a: `${price} for the website, delivered in ${days} days. A WhatsApp-status video of the invitation is ${inr(BUSINESS.priceVideo)} extra.` },
    ],
    keywords: ["Hindu wedding invitation", "Hindu wedding card online", "shaadi card online", "शादी का कार्ड", "Hindi wedding invitation", "Ganesh wedding invitation"],
  },
  {
    slug: "nikah-invitation",
    tag: "Nikah",
    label: "Nikah",
    title: "Nikah Invitation Online — Muslim Wedding E-Invite | Softmond",
    description: `Nikah invitation website with Bismillah, Mehndi, Nikah & Walima events, maps and family details. Elegant Islamic designs, ${price}, ready in ${days} days.`,
    eyebrow: "Nikah & Muslim wedding invitations",
    h1: "Nikah invitation online",
    native: "بسم الله الرحمن الرحيم",
    intro: [
      "Our Nikah designs are made only with Islamic artwork — arches, lanterns, crescent moons and geometric patterns — and open with Bismillah. There are no figures or Hindu symbols, so the invitation is right for the occasion.",
      "Add Mehndi, Nikah, Rukhsati and Walima with their own times, venues and Google Maps directions. Families, contact numbers and a countdown are all on one link that you send on WhatsApp.",
    ],
    points: [
      { title: "Opens with Bismillah", text: "Bismillah and a Quranic verse or dua at the top of the invitation." },
      { title: "Islamic artwork only", text: "Arches, lanterns, moons and calligraphic patterns — no figures." },
      { title: "Nikah to Walima", text: "Mehndi, Nikah, Rukhsati and Walima, each with time, venue and map." },
      { title: "English + हिंदी", text: "Switch the whole invitation to Hindi for elders with one tap." },
    ],
    faq: [
      { q: "Do the Nikah designs have any human figures?", a: "No. Every Nikah design uses only Islamic artwork — arches, lanterns, crescents, florals and geometric patterns." },
      { q: "Can I add Walima as a separate event?", a: "Yes. Mehndi, Nikah, Rukhsati and Walima (or any other event) each get their own date, time, venue and map." },
      { q: "Does it play music?", a: "Nikah designs open quietly, without music. Tell us if you would like background audio added." },
      { q: "How much does a Nikah invitation website cost?", a: `${price}, delivered in ${days} days, with free small corrections until the wedding day.` },
    ],
    keywords: ["Nikah invitation", "Nikah card online", "Muslim wedding invitation", "Walima invitation", "Islamic wedding invitation", "Nikah e-invite"],
  },
  {
    slug: "punjabi-wedding-invitation",
    tag: "Punjabi",
    label: "Punjabi & Sikh",
    title: "Punjabi & Sikh Wedding Invitation Website | Anand Karaj E-Invite",
    description: `Punjabi wedding invitation website in English + ਪੰਜਾਬੀ with ੴ, Chooda, Jaggo and Anand Karaj events, maps and bhangra-ready design. ${price}, ready in ${days} days.`,
    eyebrow: "Punjabi & Sikh wedding invitations",
    h1: "Punjabi & Sikh wedding invitation website",
    native: "ਵਿਆਹ ਦਾ ਸੱਦਾ — ਇੱਕ ਲਿੰਕ ਵਿੱਚ",
    intro: [
      "Punjabi weddings are loud, colourful and full of family — and so are these invitations. Phulkari colours and kaleere, ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ at the top, and every function in order: Roka, Chunni, Mehndi, Chooda, Jaggo, Anand Karaj at the Gurdwara and the reception.",
      "The whole invitation switches between English and ਪੰਜਾਬੀ (Gurmukhi) with one tap, so the elders read it in Punjabi and the cousins in English. Share one link on WhatsApp — every event has its map and a calendar button.",
    ],
    points: [
      { title: "English + ਪੰਜਾਬੀ", text: "A full Gurmukhi version — names, events, families — one tap away." },
      { title: "ੴ & Anand Karaj", text: "Ik Onkar at the top and the Anand Karaj at the Gurdwara as the main event." },
      { title: "Chooda to Doli", text: "Roka, Mehndi, Chooda, Jaggo, Anand Karaj, Reception — each with a map." },
      { title: "Phulkari & kaleere", text: "Bright phulkari patterns and golden kaleere hangings." },
    ],
    faq: [
      { q: "Is the Punjabi version in Gurmukhi?", a: "Yes. Punjabi designs come in English + ਪੰਜਾਬੀ (Gurmukhi script), and you choose which one opens first." },
      { q: "Can I add Jaggo and Chooda ceremonies?", a: "Yes — add every function you have. Each gets its own time, venue, Google Maps directions and an ‘Add to calendar’ button." },
      { q: "Is it right for an Anand Karaj?", a: "Yes. The Sikh designs open with ੴ ਸਤਿਗੁਰ ਪ੍ਰਸਾਦਿ and show the Anand Karaj at the Gurdwara as the main ceremony." },
      { q: "How much does it cost?", a: `${price} for the website, ready in ${days} days. Add ${inr(BUSINESS.priceVideo)} for a vertical video for WhatsApp status and reels.` },
    ],
    keywords: ["Punjabi wedding invitation", "Sikh wedding invitation", "Anand Karaj invitation", "Punjabi wedding card online", "ਵਿਆਹ ਦਾ ਕਾਰਡ", "Gurmukhi wedding invitation"],
  },
  {
    slug: "christian-wedding-invitation",
    tag: "Christian",
    label: "Christian",
    title: "Christian Wedding Invitation Website — Church Wedding E-Invite",
    description: `Christian wedding invitation website with a Bible verse, Holy Matrimony and reception details, church map and RSVP by WhatsApp. ${price}, ready in ${days} days.`,
    eyebrow: "Christian wedding invitations",
    h1: "Christian wedding invitation website",
    intro: [
      "Elegant, English-only invitations for a church wedding: a Bible verse at the top, the Holy Matrimony with the church’s name and map, and the reception that follows. Choose a grand navy cathedral with candlelight, a simple gold chapel window, or a rose garden in dusty blue.",
      "Guests see the order of the day, both families, directions to the church and the reception venue, and a live countdown — all on one link you send on WhatsApp, Instagram or email.",
    ],
    points: [
      { title: "A Bible verse", text: "‘Love is patient, love is kind…’ — or the verse you choose." },
      { title: "Church & reception", text: "Holy Matrimony and reception, each with time, venue and map." },
      { title: "English, beautifully set", text: "Classic serif and script lettering, no other language switch needed." },
      { title: "Calendar & directions", text: "One tap adds the wedding to a guest’s calendar or opens Google Maps." },
    ],
    faq: [
      { q: "Can I choose the Bible verse?", a: "Yes — send us the verse you would like, or we use 1 Corinthians 13:4." },
      { q: "Can I add a reception at a different venue?", a: "Yes. The church service and the reception each get their own venue, time and Google Maps link." },
      { q: "Is it only in English?", a: "Christian designs are English-only by default. Tell us if you need Malayalam, Tamil or Hindi as well." },
      { q: "How much does it cost?", a: `${price}, delivered in ${days} days, with free small corrections until the wedding day.` },
    ],
    keywords: ["Christian wedding invitation", "church wedding invitation", "Christian wedding card online", "Holy Matrimony invitation", "Catholic wedding invitation"],
  },
  {
    slug: "south-indian-wedding-invitation",
    tag: "South Indian",
    label: "South Indian",
    title: "South Indian Wedding Invitation Website — Muhurtham E-Invite",
    description: `South Indian wedding invitation website: temple and Kasavu designs, Muhurtham time, Nischayam to reception, maps and music. ${price}, ready in ${days} days.`,
    eyebrow: "South Indian wedding invitations",
    h1: "South Indian wedding invitation website",
    native: "शुभ मुहूर्तम्",
    intro: [
      "Banana leaves, nadaswaram, kanchipuram silk, the nilavilakku lamp and Kasavu gold — our South Indian designs are made for Tamil, Telugu, Kannada and Malayali weddings. The Muhurtham time is the centre of the invitation, with a live countdown to it.",
      "Add Nischayam, Mehendi, the Muhurtham and the reception, each with its venue and Google Maps directions. Families, contacts and a calendar button are all on one link for WhatsApp.",
    ],
    points: [
      { title: "Muhurtham first", text: "The auspicious time, shown large, with a countdown to the minute." },
      { title: "Temple & Kerala", text: "A temple-wedding design and a Kerala design in cream and Kasavu gold." },
      { title: "Every function", text: "Nischayam, Mehendi, Muhurtham, Reception — each with a map." },
      { title: "Shared on WhatsApp", text: "One link for every relative, in India or abroad." },
    ],
    faq: [
      { q: "Can the invitation be in Tamil, Telugu or Malayalam?", a: "Our South Indian designs come in English + हिंदी today. Message us on WhatsApp if you need Tamil, Telugu, Kannada or Malayalam — we will tell you what we can do." },
      { q: "Can the Muhurtham time be exact, like 9:12 AM?", a: "Yes — any time you give us, and the countdown runs to that minute." },
      { q: "Is there a Kerala design?", a: "Yes. The Kerala design is in cream and gold, with the nilavilakku lamp, a mandap and a sadya feast." },
      { q: "How much does it cost?", a: `${price} for the website, ready in ${days} days.` },
    ],
    keywords: ["South Indian wedding invitation", "Tamil wedding invitation", "Telugu wedding invitation", "Kerala wedding invitation", "Muhurtham invitation", "temple wedding invitation"],
  },
  {
    slug: "whatsapp-wedding-invitation",
    tag: null,
    label: "For WhatsApp",
    title: "Wedding Invitation for WhatsApp — Digital Card Link | Softmond",
    description: `Send your wedding invitation on WhatsApp as one beautiful link: animated opening, every event with maps, music, countdown and guest names. ${price}, ready in ${days} days.`,
    eyebrow: "Digital wedding invitation for WhatsApp",
    h1: "Wedding invitation for WhatsApp",
    native: "व्हाट्सऐप पर भेजें — शादी का डिजिटल निमंत्रण",
    intro: [
      "Most wedding invitations today are sent on WhatsApp — but a PDF or a video can’t hold your venue maps, change when a time moves, or greet each guest by name. A wedding invitation website can.",
      "You get one link like wedding-invitation.softmond.com/rahul-weds-pooja. When a guest taps it, the invitation opens with an animation and music, shows every event with Google Maps directions and an ‘Add to calendar’ button, and counts down to the big day. Add ?to=Sharma Ji to the link and it greets that guest by name.",
    ],
    points: [
      { title: "A rich link preview", text: "Your names and date appear as a picture card in the WhatsApp chat." },
      { title: "Greets each guest", text: "‘Dear Sharma Ji’ — a personal link for every family, at no extra cost." },
      { title: "Maps & calendar", text: "Every event opens in Google Maps and saves to the guest’s calendar." },
      { title: "Always up to date", text: "Time or venue changed? We update the same link — no resending." },
    ],
    faq: [
      { q: "Does the guest need an app?", a: "No. The invitation opens in the phone’s browser straight from WhatsApp — on Android and iPhone." },
      { q: "Will WhatsApp show a picture with the link?", a: "Yes. The link shows a preview card with your names and date, so it looks like an invitation, not a plain link." },
      { q: "Can I also get a video for WhatsApp status?", a: `Yes — add ${inr(BUSINESS.priceVideo)} and we record a vertical video of your invitation for status and Instagram reels.` },
      { q: "How much does it cost?", a: `${price} one-time for the website, ready in ${days} days, with free small corrections until the wedding.` },
    ],
    keywords: ["wedding invitation for WhatsApp", "WhatsApp wedding invitation", "digital wedding card", "wedding invitation link", "online wedding invitation", "e-invite for wedding"],
  },
];

export const ceremonyBySlug = (slug: string) => ceremonies.find((c) => c.slug === slug);
/** the landing page for a gallery tag, if there is one */
export const ceremonyForTag = (tag: string) => ceremonies.find((c) => c.tag === tag);
