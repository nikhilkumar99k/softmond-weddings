import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, DoorOpen, Flower2, PencilLine, PhoneCall, UserRound, X } from "lucide-react";
import { GoldDivider } from "@/components/Art";
import { Reveal } from "@/components/ui";
import Price from "@/components/Price";
import InstagramIcon from "@/components/InstagramIcon";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site/Chrome";
import { BUSINESS, inr, SITE_URL, whatsappOrderUrl } from "@/lib/site";
import { themes } from "@/lib/themes";
import { FACTS, SUMMARY } from "@/data/facts";
import Gallery, { Phone, TemplateMarquee } from "@/components/site/Gallery";
import { CeremonyTiles, HeroPhone, LiveFeatures, StickyOrderBar } from "@/components/site/Landing";

/** the browser bar matches the site header (the root layout's red is for the invitations) */
export const viewport = { themeColor: "#FFFDFA" };

const TITLE = "Wedding Invitation Website & Digital E-Invite in India | Softmond Weddings";
const DESCRIPTION = `Personalised wedding invitation website for WhatsApp — ${themes.length} hand-painted designs for Hindu, Nikah, Punjabi, Christian & South Indian weddings, with events, maps, music, countdown and Hindi. ${inr(BUSINESS.priceSite)}, ready in ${BUSINESS.deliveryDays} days.`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "wedding invitation website",
    "digital wedding invitation",
    "online wedding invitation",
    "wedding e-invite",
    "WhatsApp wedding invitation",
    "wedding invitation link",
    "Hindu wedding invitation",
    "Nikah invitation online",
    "Punjabi wedding invitation",
    "South Indian wedding invitation",
    "Christian wedding invitation",
    "wedding invitation in Hindi",
    "animated wedding invitation",
    "wedding invitation video",
  ],
  alternates: { canonical: "/" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/" },
};

const EXTRAS = [
  { icon: DoorOpen, title: "A grand opening", text: "Palace doors, a sealed envelope or a card that lifts away." },
  { icon: UserRound, title: "Personal for each guest", text: "Send “…?to=Sharma Ji” and the invitation greets them by name." },
  { icon: PhoneCall, title: "Family & contacts", text: "Both families, your elders and tap-to-call numbers." },
  { icon: PencilLine, title: "Change anytime", text: "Time or venue moved? The same link updates for everyone." },
];

const COMPARE: { row: string; video: boolean | string; us: boolean | React.ReactNode }[] = [
  { row: "Cost", video: "₹2,000–5,000", us: <Price amount={BUSINESS.priceSite} /> },
  { row: "Instant to every guest", video: true, us: true },
  { row: "Timings & maps", video: false, us: true },
  { row: "Countdown & music", video: "music only", us: true },
  { row: "Guest's name on it", video: false, us: true },
  { row: "Edit anytime", video: false, us: true },
];

const FAQ = [
  { q: "What's included?", a: `A grand opening (palace doors, a sealed envelope or a card), a live countdown, every event with maps and directions, both families with tap-to-call numbers, music and a flower shower, in English with हिंदी or ਪੰਜਾਬੀ. Guests need no app — and with “…?to=Sharma Ji” the invitation greets each guest by name. Small corrections are free.` },
  { q: "How do I order?", text: `Pick a design, then fill the order form (about 10 minutes) or simply send your details on WhatsApp. Pay ${inr(BUSINESS.priceSite)} online (any UPI app, card or netbanking) — you get an order ID and an email with your order summary. We send a private preview on WhatsApp, and your final link within ${BUSINESS.deliveryDays} days.`, a: <>{"Pick a design, then fill the order form (about 10 minutes) or simply send your details on WhatsApp. Pay "}<Price amount={BUSINESS.priceSite} />{` online (any UPI app, card or netbanking) — you get an order ID and an email with your order summary. We send a private preview on WhatsApp, and your final link within ${BUSINESS.deliveryDays} days.`}</> },
  { q: "Do you make Nikah, Sikh, Christian and South Indian invitations?", a: "Yes. Nikah designs open with Bismillah and use only Nikah artwork; Punjabi designs come in English + ਪੰਜਾਬੀ with ੴ; Christian designs are English-only with a Bible verse; South Indian designs have Muhurtham and Kasavu details." },
  { q: "When will I get my invitation?", a: `Within ${BUSINESS.deliveryDays} days of payment confirmation, usually sooner. We share a private preview first so you can ask for changes.` },
  { q: "What will my link look like?", a: "wedding-invitation.softmond.com/yourname-weds-partnername — one clean link to share on WhatsApp, Instagram or SMS. Add ?to=Guest Name and it greets each guest personally." },
  { q: "Can I change details later?", a: "Yes. Small corrections (spelling, time, venue) are free until the wedding day — just message us." },
  { q: "Do you make the video too?", a: `Yes — add ${inr(BUSINESS.priceVideo)} and we record a vertical video of your invitation, perfect for WhatsApp status and Instagram reels.` },
  { q: "Is my family's information private?", a: "Your invitation is hidden from Google and only opens for people you share the link with. We delete your data 3 months after the wedding." },
];

const STEPS = [
  { n: "I", t: "Choose a design", d: "Try the live demos." },
  { n: "II", t: "Share your details", d: "Form or WhatsApp." },
  { n: "III", t: <>Pay <Price amount={BUSINESS.priceSite} /></>, d: "Online — UPI, card or netbanking." },
  { n: "IV", t: "Approve the preview", d: "Ask for any change." },
  { n: "V", t: "Share your link", d: `Within ${BUSINESS.deliveryDays} days.` },
];

/** an editorial section heading: small caps eyebrow, serif headline with one italic script word */
function Heading({ eyebrow, before, accent, after = "", light = false }: { eyebrow: string; before: string; accent: string; after?: string; light?: boolean }) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      <p className="eyebrow">{eyebrow}</p>
      <h2 className={`mt-3 text-balance font-serif text-[clamp(2.1rem,5.4vw,3.6rem)] font-normal leading-[1.08] ${light ? "text-ivory" : "text-ink"}`}>
        {before} <em className="font-script text-[1.25em] font-normal not-italic gold-foil">{accent}</em>
        {after}
      </h2>
      <GoldDivider className="mx-auto mt-4 w-48" />
    </Reveal>
  );
}

export default function Home() {
  const hero = themes[0];
  return (
    <div className="site-theme theme-root min-h-screen">
      <SiteHeader />
      <main className="overflow-x-clip">
        {/* ---------- hero: the promise on the left, the hero product running live on the right ---------- */}
        <section className="relative isolate overflow-hidden px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:pb-28">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ background: "radial-gradient(42% 55% at 74% 42%, rgb(var(--c-gold) / .28), transparent 70%), radial-gradient(35% 40% at 8% 8%, rgb(var(--c-maroon) / .08), transparent 70%)" }} />
          <div aria-hidden="true" className="texture-buti pointer-events-none absolute inset-0 -z-10 opacity-40" />
          <div className="mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
            <Reveal className="text-center lg:text-left">
              <p className="eyebrow">Softmond Weddings · Digital wedding invitations</p>
              <h1 className="mt-5 text-balance font-serif text-[clamp(2.45rem,6.4vw,4.4rem)] font-normal leading-[1.04] text-ink">
                Get your personalised <em className="font-script text-[1.16em] font-normal not-italic leading-[0.9] gold-foil">wedding invitation</em> website
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-balance font-serif text-xl leading-relaxed text-ink-soft lg:mx-0">
                Your names, every event with maps, both families, music and a countdown — on one beautiful link you share on WhatsApp.
              </p>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link href="/order" className="btn-primary w-full sm:w-auto">
                  Create my invitation <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="#themes" className="btn-outline w-full !bg-transparent sm:w-auto">See all {themes.length} designs</Link>
              </div>
              <ul className="mx-auto mt-7 grid max-w-sm grid-cols-2 gap-x-4 gap-y-2 text-left font-serif text-[1.05rem] text-ink-soft sm:flex sm:max-w-none sm:flex-wrap sm:justify-center sm:gap-x-6 lg:justify-start">
                {([["price", <><Price amount={BUSINESS.priceSite} /> one-time</>], ["days", `Ready in ${BUSINESS.deliveryDays} days`], ["app", "No app for guests"], ["lang", "English + हिंदी / ਪੰਜਾਬੀ"]] as const).map(([k, x]) => (
                  <li key={k} className="flex items-center gap-1.5 whitespace-nowrap">
                    <Check className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                    {x}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.15} className="pb-12">
              <HeroPhone />
            </Reveal>
          </div>
        </section>

        {/* ---------- every template, gliding past in two rows ---------- */}
        <section className="border-y border-gold/25 bg-ivory-deep/40 py-8" aria-label="All templates">
          <TemplateMarquee row={0} speed={90} />
          <TemplateMarquee row={1} reverse speed={110} />
          <p className="mt-3 text-center font-display text-[0.68rem] uppercase tracking-[0.22em] text-maroon">Tap any to open it live</p>
        </section>

        {/* ---------- the collection ---------- */}
        <section id="themes" className="scroll-mt-20 px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Heading eyebrow="The collection" before="Choose your" accent="design" />
            <p className="mx-auto mt-4 max-w-2xl text-center font-serif text-lg text-ink-soft">Pick a colour, then open the live demo.</p>
            <Gallery />
          </div>
        </section>

        {/* ---------- for every ceremony ---------- */}
        <section className="px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Heading eyebrow="For every ceremony" before="Made for" accent="your traditions" />
            <CeremonyTiles />
          </div>
        </section>

        {/* ---------- the hero product ---------- */}
        <section className="relative overflow-hidden bg-[radial-gradient(60%_70%_at_75%_50%,rgb(var(--c-gold)/.22),transparent_70%),linear-gradient(180deg,rgb(var(--c-ivory-deep)/.6),rgb(var(--c-ivory)))] px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
            <Reveal className="text-center lg:text-left">
              <p className="eyebrow">Our signature design</p>
              <h2 className="mt-3 font-script text-[clamp(3rem,9vw,5rem)] leading-none text-maroon">{hero.name}</h2>
              <p className="mx-auto mt-4 max-w-md font-serif text-xl leading-relaxed text-ink-soft lg:mx-0">{hero.tagline}</p>
              <ul className="mx-auto mt-6 max-w-md space-y-2 text-left font-serif text-lg text-ink-soft lg:mx-0">
                {["Palace doors with music", `${hero.colors.length} colours, light & dark`, "Haldi to Vidaai"].map((x) => (
                  <li key={x} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />{x}</li>
                ))}
              </ul>
              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row lg:justify-start">
                <Link href={`/order?theme=${hero.id}&color=${hero.colors[0].id}`} className="btn-primary w-full sm:w-auto">Choose {hero.name} · <Price amount={BUSINESS.priceSite} /></Link>
                <Link href={`/demo/${hero.id}?color=${hero.colors[1].id}`} target="_blank" rel="noopener" className="btn-outline w-full !bg-transparent sm:w-auto">Open the demo</Link>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="relative mx-auto h-[24rem] w-full max-w-[34rem] sm:h-[30rem]">
              {hero.colors.map((c, i) => {
                const pos = ["left-[2%] top-10 -rotate-[10deg] z-0", "left-[24%] top-3 -rotate-[3deg] z-10", "left-[46%] top-3 rotate-[3deg] z-20", "left-[66%] top-10 rotate-[10deg] z-10"][i] ?? "";
                return (
                  <Link key={c.id} href={`/demo/${hero.id}?color=${c.id}`} target="_blank" rel="noopener" className={`group absolute w-[32%] ${pos}`} aria-label={`${hero.name} in ${c.name}`}>
                    <Phone theme={hero} color={c.id} className="transition duration-500 group-hover:-translate-y-3" />
                    
                  </Link>
                );
              })}
            </Reveal>
          </div>
        </section>

        {/* ---------- features, shown working ---------- */}
        <section className="texture-buti bg-ivory-deep/40 px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Heading eyebrow="Everything included" before="Made to be" accent="remembered" />
            <LiveFeatures />
            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {EXTRAS.map((f, i) => (
                <Reveal key={f.title} delay={(i % 4) * 0.06} className="rounded-2xl border border-gold/30 bg-ivory/80 px-5 py-5 text-center [&>svg]:mx-auto">
                  <f.icon className="h-6 w-6 text-maroon" aria-hidden="true" />
                  <h3 className="mt-3 font-serif text-xl text-ink">{f.title}</h3>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- how it works ---------- */}
        <section id="how" className="scroll-mt-20 px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Heading eyebrow="How it works" before="Five steps to" accent="your link" />
            <ol className="relative mt-10 grid gap-5 md:mt-14 md:grid-cols-5 md:gap-4">
              <div aria-hidden="true" className="absolute left-[10%] right-[10%] top-7 hidden h-px bg-gradient-to-r from-transparent via-gold/60 to-transparent md:block" />
              {STEPS.map((s, i) => (
                <Reveal key={s.n} delay={i * 0.08} className="relative flex items-center gap-4 text-left md:block md:text-center">
                  <span className="relative flex h-12 w-12 shrink-0 items-center md:mx-auto md:h-14 md:w-14 justify-center rounded-full border border-gold/60 bg-ivory font-serif text-xl italic text-maroon shadow-card">{s.n}</span>
                  <span className="block">
                    <h3 className="font-serif text-xl text-ink md:mt-4">{s.t}</h3>
                    <p className="font-serif text-base leading-snug text-ink-soft md:mx-auto md:mt-2 md:max-w-[15rem]">{s.d}</p>
                  </span>
                </Reveal>
              ))}
            </ol>
            <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/order" className="btn-primary w-full sm:w-auto">Fill the order form</Link>
              <a href={whatsappOrderUrl("Hi Softmond! I'd like to order a wedding invitation website. Here are our details:")} target="_blank" rel="noopener noreferrer" className="btn-outline w-full !border-[#25D366] sm:w-auto">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Send details on WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* ---------- compare ---------- */}
        <section className="texture-buti bg-ivory-deep/40 px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-4xl">
            <Reveal className="text-center">
              <p className="eyebrow">Why a wedding website</p>
              <h2 className="mt-3 font-serif text-[clamp(2.1rem,5.4vw,3.6rem)] font-normal leading-[1.08] text-ink">The <em className="font-script text-[1.25em] font-normal not-italic gold-foil">smarter</em> invitation</h2>
            </Reveal>
            <Reveal className="mt-10 overflow-x-auto rounded-2xl border border-gold/40 bg-ivory shadow-card">
              <table className="w-full min-w-[22rem] text-left font-serif text-base">
                <thead>
                  <tr className="border-b border-gold/30 font-display text-[0.7rem] uppercase tracking-[0.14em] text-ink-soft">
                    <th className="px-4 py-4 font-normal" />
                    <th className="px-3 py-4 text-center font-normal">Video invite</th>
                    <th className="bg-maroon/5 px-3 py-4 text-center font-normal text-maroon">Softmond</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map((r) => (
                    <tr key={r.row} className="border-b border-gold/15 last:border-0">
                      <td className="px-4 py-3.5 text-ink">{r.row}</td>
                      {[r.video, r.us].map((v, i) => (
                        <td key={i} className={`px-3 py-3.5 text-center ${i === 1 ? "bg-maroon/5 font-medium text-maroon" : "text-ink-soft"}`}>
                          {v === true ? <Check className="mx-auto h-5 w-5 text-[#2f8a4c]" aria-label="yes" /> : v === false ? <X className="mx-auto h-5 w-5 text-ink-soft/50" aria-label="no" /> : v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>
          </div>
        </section>

        {/* ---------- pricing ---------- */}
        <section id="pricing" className="scroll-mt-20 px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-4xl">
            <Reveal className="text-center">
              <p className="eyebrow">One simple price</p>
              <h2 className="mt-3 font-serif text-[clamp(2.1rem,5.4vw,3.6rem)] font-normal leading-[1.08] text-ink">Pay <em className="font-script text-[1.25em] font-normal not-italic gold-foil">once</em>, celebrate always</h2>
            </Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <Reveal className="ornate-card flex flex-col px-8 pb-9 pt-10 text-center">
                <p className="eyebrow">Invitation website</p>
                <p className="mt-3 font-display text-5xl font-light text-ink">
                  {BUSINESS.priceWas > BUSINESS.priceSite && <s className="mr-3 align-middle text-2xl text-ink-soft/70 decoration-gold-deep/70">{inr(BUSINESS.priceWas)}</s>}
                  {inr(BUSINESS.priceSite)}
                </p>
                <ul className="mx-auto mb-9 mt-6 space-y-2 text-left font-serif text-lg text-ink-soft">
                  {[`Any of ${themes.length} designs`, "All events & maps", "Music & countdown", `Ready in ${BUSINESS.deliveryDays} days`].map((x) => (
                    <li key={x} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />{x}</li>
                  ))}
                </ul>
                <Link href="/order" className="btn-primary mt-auto">Order now</Link>
              </Reveal>
              <Reveal delay={0.1} className="ornate-card relative flex flex-col overflow-hidden px-8 pb-9 pt-10 text-center">
                <span className="absolute right-4 top-4 rounded-full bg-maroon px-3 py-1 font-display text-[0.6rem] uppercase tracking-[0.18em] text-ivory">Popular</span>
                <p className="eyebrow">Website + video</p>
                <p className="mt-3 font-display text-5xl font-light text-ink">
                  {BUSINESS.priceWas > BUSINESS.priceSite && <s className="mr-3 align-middle text-2xl text-ink-soft/70 decoration-gold-deep/70">{inr(BUSINESS.priceWas + BUSINESS.priceVideo)}</s>}
                  {inr(BUSINESS.priceSite + BUSINESS.priceVideo)}
                </p>
                <ul className="mx-auto mb-9 mt-6 space-y-2 text-left font-serif text-lg text-ink-soft">
                  {["Everything in the website", "Video for WhatsApp status", "Ready for Instagram reels"].map((x) => (
                    <li key={x} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />{x}</li>
                  ))}
                </ul>
                <Link href="/order?video=1" className="btn-primary mt-auto">Order with video</Link>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------- at a glance: short, quotable facts for people, search snippets and AI assistants ---------- */}
        <section id="at-a-glance" aria-labelledby="glance-h" className="px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-4xl">
            <Reveal className="text-center">
              <p className="eyebrow">At a glance</p>
              <h2 id="glance-h" className="mt-3 font-serif text-[clamp(2.1rem,5.4vw,3.6rem)] font-normal leading-[1.08] text-ink">{BUSINESS.name} <em className="font-script text-[1.25em] font-normal not-italic gold-foil">in short</em></h2>
            </Reveal>
            <p className="answer mx-auto mt-8 max-w-3xl rounded-2xl border-l-4 border-gold bg-ivory/90 px-5 py-4 font-serif text-xl leading-relaxed text-ink">{SUMMARY}</p>
            <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-gold/30 bg-gold/20 sm:grid-cols-2">
              {FACTS.map((f) => (
                <div key={f.label} className="bg-ivory px-5 py-4">
                  <dt className="font-display text-[0.66rem] uppercase tracking-[0.18em] text-maroon">{f.label}</dt>
                  <dd className="mt-1 font-serif text-lg leading-snug text-ink">{f.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-center font-serif text-lg text-ink-soft">
              New to digital invitations? Read the <Link href="/guide/digital-wedding-invitation/" className="text-maroon underline decoration-gold/60 underline-offset-4">complete guide</Link>.
            </p>
          </div>
        </section>

        {/* ---------- faq ---------- */}
        <section id="faq" className="texture-jaali scroll-mt-20 bg-ivory-deep/50 px-4 py-14 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-3xl">
            <Reveal className="text-center">
              <p className="eyebrow">Questions</p>
              <h2 className="mt-3 font-serif text-[clamp(2.1rem,5.4vw,3.6rem)] font-normal leading-[1.08] text-ink">Good to <em className="font-script text-[1.25em] font-normal not-italic gold-foil">know</em></h2>
            </Reveal>
            <div className="mt-10 space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-gold/35 bg-ivory px-6 py-4 open:shadow-card">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl text-ink">
                    {f.q}
                    <Flower2 className="h-5 w-5 shrink-0 text-gold-deep transition duration-300 group-open:rotate-90" aria-hidden="true" />
                  </summary>
                  <p className="mt-3 font-serif text-lg leading-relaxed text-ink-soft">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- final call ---------- */}
        <section className="px-4 py-20 text-center sm:px-6 sm:py-24">
          <Reveal className="mx-auto max-w-2xl">
            <h2 className="font-script text-[clamp(2.6rem,8vw,4.2rem)] leading-tight text-maroon">Let&apos;s make your invitation</h2>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/order" className="btn-primary w-full sm:w-auto">Start my order</Link>
              <a href={whatsappOrderUrl("Hi Softmond! I'd like a wedding invitation website.")} target="_blank" rel="noopener noreferrer" className="btn-outline w-full !border-[#25D366] sm:w-auto">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> WhatsApp {BUSINESS.whatsappLabel}
              </a>
            </div>
            <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 font-serif text-lg text-ink-soft hover:text-maroon">
              <InstagramIcon className="h-5 w-5 text-[#C13584]" /> Follow {BUSINESS.instagramHandle} for new designs
            </a>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
      {/* structured data: who we are, what we sell and the FAQ — so Google can show rich results */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }} />
      <WhatsAppFab className="max-md:hidden" />
      <StickyOrderBar />
    </div>
  );
}

/** schema.org data for the home page (plain text only — no JSX) */
function structuredData() {
  const org = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#org`,
    name: BUSINESS.name,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon.png`,
    email: BUSINESS.email,
    telephone: BUSINESS.whatsappLabel.replace(/\s/g, ""),
    areaServed: "IN",
    sameAs: [BUSINESS.instagram, BUSINESS.pinterest],
    contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: BUSINESS.whatsappLabel.replace(/\s/g, ""), email: BUSINESS.email, availableLanguage: ["English", "Hindi"] },
  };
  const site = { "@type": "WebSite", "@id": `${SITE_URL}/#site`, url: `${SITE_URL}/`, name: BUSINESS.name, publisher: { "@id": `${SITE_URL}/#org` }, inLanguage: "en-IN" };
  const product = {
    "@type": "Product",
    name: "Wedding Invitation Website",
    description: `A personalised wedding invitation website on one link: grand opening, countdown, every event with maps, both families, music and English with Hindi or Punjabi. ${themes.length} designs.`,
    brand: { "@type": "Brand", name: BUSINESS.name },
    image: themes.slice(0, 6).map((t) => `${SITE_URL}/themes/${t.id}.jpg`),
    offers: {
      "@type": "Offer",
      price: BUSINESS.priceSite,
      priceCurrency: "INR",
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/order/`,
      seller: { "@id": `${SITE_URL}/#org` },
    },
  };
  const faq = {
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: typeof f.a === "string" ? f.a : f.text ?? "" } })),
  };
  return { "@context": "https://schema.org", "@graph": [org, site, product, faq] };
}
