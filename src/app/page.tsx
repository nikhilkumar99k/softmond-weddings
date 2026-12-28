import fs from "node:fs";
import path from "node:path";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import Price, { Off } from "@/components/Price";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site/Chrome";
import { BUSINESS, HERO_ORDER, inr, SITE_URL, whatsappOrderUrl } from "@/lib/site";
import { mixedColor, themes } from "@/lib/themes";
import { FACTS, SUMMARY } from "@/data/facts";
import Gallery from "@/components/site/Gallery";
import { StickyOrderBar } from "@/components/site/Landing";
import { siteFonts } from "@/lib/siteFonts";
import { Cursor, Parallax, Rise, RiseText, SmoothScroll } from "@/components/site/home/motion";
import { HandsScene, Peek, ScrollProgress } from "@/components/site/home/Wedding";
import Intro from "@/components/site/home/Intro";
import { WalkScene } from "@/components/site/home/Walk";
import { CeremonyIndex, CeremonyMarquee, DesignPanels, HeroDevice, IncludedList, MotionWall, ScrollLitText } from "@/components/site/home/Sections";

/** the browser bar matches the site (the root layout's red is for the invitations) */
export const viewport = { themeColor: "#0C0B0A" };


const HERO_TITLE = "Your wedding deserves an invitation worth opening.";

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

/** A section's opening: a short label in the left column, the heading in the rest */
function Head({ label, title, id, children }: { label: string; title: string; id?: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-[88rem] gap-6 px-5 sm:px-8 md:grid-cols-12">
      <p className="pt-3 text-[0.95rem] text-ash md:col-span-3">{label}</p>
      <div className="md:col-span-9">
        <RiseText as="h2" text={title} className="display block text-[clamp(2.6rem,6.4vw,6rem)] text-bone" />
        {id && <span id={id} />}
        {children}
      </div>
    </div>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 9 9 3M4 3h5v5" />
    </svg>
  );
}

const WA_MESSAGE = "Hi Softmond! I'd like to order a wedding invitation website. Here are our details:";

/**
 * The strip shows every design, in the same order and colours as the "All designs" listing below
 * (each in the colour the listing shows it in).
 */
const TOP_DESIGNS = themes.map((t, i) => {
  const color = mixedColor(t, i);
  // a 360 px copy in /themes/thumb (node scripts/thumbs.mjs) when there is one, else the full preview
  const thumb = fs.existsSync(path.join(process.cwd(), "public/themes/thumb", `${t.id}-${color}.webp`));
  return { t, color, ceremony: t.tags[0], src: thumb ? `/themes/thumb/${t.id}-${color}.webp` : `/themes/${t.id}-${color}.jpg` };
});
const ASK_MESSAGE = "Hi Softmond! I saw your wedding invitation designs and would like to know more.";

/**
 * Phones and tablets: a swipe row of designs right under the hero buttons, with the price and a WhatsApp chat,
 * so a visitor from an ad sees the work on the first screens (the full collection is 10 screens down).
 * Thumbnails are 360 px webp copies in /themes/thumb (about 25 KB each; the first three load at once, the rest as the row is swiped). Links open the demo in the same tab,
 * which is what in-app browsers (Instagram, Facebook) handle best; Back returns here.
 */
function TopDesigns() {
  return (
    <div data-place="top-designs" data-track-view="saw_designs" className="hero-in mt-10 lg:hidden" style={{ "--d": "0.5s" } as React.CSSProperties}>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-[1rem] text-bone">Tap a design to open its live invitation</p>
        <Link href="#themes" className="-my-2 shrink-0 py-2 text-[0.95rem] text-marigold2 underline decoration-marigold2/40 underline-offset-4">
          All {themes.length}
        </Link>
      </div>
      <ul className="-mx-5 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-5 pb-2 [scroll-padding-inline:1.25rem] [scrollbar-width:none] sm:-mx-8 sm:gap-4 sm:px-8 sm:[scroll-padding-inline:2rem] [&::-webkit-scrollbar]:hidden">
        {TOP_DESIGNS.map(({ t, color, ceremony, src }, i) => {
          return (
            <li key={t.id} className="w-[8.5rem] shrink-0 snap-start sm:w-[10rem]">
              <Link href={`/demo/${t.id}/?color=${color}`} className="group block" aria-label={`${t.name}, ${ceremony}: open the live invitation`}>
                <span className="block overflow-hidden rounded-[1.1rem] border border-bone/15 bg-bone/5 transition-transform duration-300 ease-[cubic-bezier(.34,1.5,.64,1)] group-active:scale-[.97]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" width={360} height={680} decoding="async" loading={i < 3 ? "eager" : "lazy"} fetchPriority={i < 2 ? "auto" : "low"} className="aspect-[9/17] w-full object-cover object-top" />
                </span>
                <span className="mt-2.5 block text-[0.95rem] leading-tight text-bone">{t.name}</span>
                <span className="mt-0.5 block text-[0.82rem] text-ash">{ceremony}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 border-t border-bone/10 pt-5 sm:flex sm:items-center sm:gap-10">
        <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1 leading-tight sm:block">
          <span className="display text-[1.7rem] text-bone">
            {inr(BUSINESS.priceSite)}
            {BUSINESS.priceWas > BUSINESS.priceSite && <s className="ml-2 font-ui text-[0.9rem] text-ash/70">{inr(BUSINESS.priceWas)}</s>}
          </span>
          <span className="text-[0.85rem] text-ash sm:mt-1 sm:block">Paid once, ready in {BUSINESS.deliveryDays} days</span>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-0 sm:flex sm:gap-3">
          <Link href={HERO_ORDER} className="btn-gloss inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 text-[0.98rem] font-medium sm:px-6">
            Order now
            <Arrow className="h-3 w-3" />
          </Link>
          <a
            href={whatsappOrderUrl(ASK_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="gloss press inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-[0.98rem] font-medium text-[#062a12] [--gloss-glow:rgb(37_211_102/.5)] sm:px-5"
          >
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className={`site-theme theme-root min-h-screen ${siteFonts}`}>
      <Intro />
      <SmoothScroll />
      <Cursor />
      <ScrollProgress />
      <SiteHeader />
      <main className="overflow-x-clip">
        {/* ---------- hero ---------- */}
        <section data-place="hero" className="relative isolate overflow-hidden pb-14 pt-8 sm:pt-12 lg:pb-16">
          <div aria-hidden="true" className="pointer-events-none absolute right-[-10%] top-[8%] -z-10 h-[46rem] w-[46rem] rounded-full bg-[radial-gradient(closest-side,rgba(241,165,50,.16),transparent)] motion-safe:animate-[heroGlow_18s_ease-in-out_infinite_alternate]" />
          <div className="mx-auto grid max-w-[88rem] items-center gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-8">
            {/* min-w-0: the design strip's swipe row must not widen the column past the screen */}
            <div className="min-w-0 lg:col-span-8">
              <div className="hero-in" style={{ "--rise": "10px" } as React.CSSProperties}>
                <p className="flex items-center gap-3 text-[0.95rem] text-ash">
                  <span className="relative flex h-2 w-2"><span className="absolute inset-0 rounded-full bg-marigold2 motion-safe:animate-ping" /><span className="relative h-2 w-2 rounded-full bg-marigold2" /></span>
                  Wedding invitation websites for Indian weddings
                </p>
              </div>
              <h1 aria-label={HERO_TITLE} className="display mt-6 block text-balance text-[clamp(3rem,7vw,7.4rem)] text-bone">
                {/* the space sits between the masks: a space inside an inline-block's end is dropped */}
                {HERO_TITLE.split(" ").map((w, i, all) => (
                  <Fragment key={i}>
                    <span aria-hidden="true" className="word-mask">
                      <span className="hero-word" style={{ "--d": `${0.1 + i * 0.06}s` } as React.CSSProperties}>{w}</span>
                    </span>
                    {i < all.length - 1 && " "}
                  </Fragment>
                ))}
              </h1>
              <div className="hero-in mt-9 grid gap-8 xl:grid-cols-[minmax(0,26rem)_auto] xl:items-end" style={{ "--d": "0.4s" } as React.CSSProperties}>
                <p className="max-w-[30rem] text-[1.12rem] leading-relaxed text-ash">
                  We design, build and deliver your invitation as one beautiful link: every event with maps, both families, music and a countdown, ready to share on WhatsApp.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href={HERO_ORDER} className="btn-gloss group inline-flex items-center gap-3 rounded-full py-3 pl-6 pr-3 text-[1rem] font-medium">
                    Create my invitation
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1a1206] text-marigold2 transition-transform duration-500 group-hover:rotate-45"><Arrow className="h-3 w-3" /></span>
                  </Link>
                  {/* phones and tablets have the design strip right below instead */}
                  <Link href="#designs" className="btn-glass inline-flex items-center rounded-full px-6 py-3 text-[1rem] max-lg:hidden">
                    See the designs
                  </Link>
                </div>
              </div>
              <TopDesigns />
            </div>
            <div className="lg:col-span-4">
              <Parallax amount={40}>
                <HeroDevice />
              </Parallax>
            </div>
          </div>

          <div className="hero-in mx-auto mt-16 max-w-[88rem] px-5 sm:px-8 lg:mt-20" style={{ "--d": "0.65s" } as React.CSSProperties}>
            <dl className="glass grid grid-cols-2 rounded-[1.75rem] md:grid-cols-4">
              {[
                [<>{inr(BUSINESS.priceSite)}{BUSINESS.priceWas > BUSINESS.priceSite && <s className="ml-2 text-[0.5em] text-ash/70">{inr(BUSINESS.priceWas)}</s>}</>, "Paid once, no subscription"],
                [`${BUSINESS.deliveryDays} days`, "From order to your link"],
                [`${themes.length} designs`, "Hand-painted, each with a live demo"],
                ["3 scripts", "English with हिंदी or ਪੰਜਾਬੀ"],
              ].map(([v, l], i) => (
                <div key={i} className={`flex flex-col-reverse border-bone/10 px-4 py-6 sm:px-7 ${i % 2 ? "border-l" : ""} ${i ? "md:border-l" : ""} ${i > 1 ? "max-md:border-t" : ""}`}>
                  <dt className="mt-1 text-[0.92rem] text-ash">{l}</dt>
                  <dd className="display text-[clamp(1.9rem,3.2vw,2.8rem)] text-bone">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- every ceremony, gliding past (runs with the scroll) ---------- */}
        <CeremonyMarquee />

        {/* ---------- about ---------- */}
        <section id="about" className="relative isolate overflow-clip py-24 sm:py-36">
          <Peek art="indian_wedding_bride_dulhan" className="bottom-0 left-0 h-[min(64%,32rem)]" from={{ x: "-75%", rotate: -6 }} to={{ x: "-40%", rotate: 0 }} fade="bottom" opacity={0.26} />
          <Peek art="indian_wedding_groom_dulha" className="bottom-0 right-0 h-[min(64%,32rem)]" from={{ x: "75%", rotate: 6 }} to={{ x: "40%", rotate: 0 }} fade="bottom" opacity={0.26} />
          <div className="mx-auto grid max-w-[88rem] gap-8 px-5 sm:px-8 md:grid-cols-12">
            <p className="pt-3 text-[0.95rem] text-ash md:col-span-3">About Softmond Weddings</p>
            <div className="md:col-span-9">
              <ScrollLitText
                className="display text-[clamp(1.9rem,4vw,3.6rem)] leading-[1.12] text-bone"
                text="We are the wedding studio of Softmond, a software studio in India. Every design is painted by hand and built like a product: it opens fast on any phone, keeps your family's details private, and can be changed until the wedding day."
              />
              <Rise className="mt-12 flex flex-wrap gap-x-10 gap-y-3 text-[1rem] text-ash">
                <span>Hindu, Nikah, Punjabi &amp; Sikh, Christian and South Indian weddings</span>
                <span>Nothing for guests to install</span>
              </Rise>
            </div>
          </div>
        </section>

        {/* ---------- the editorial portrait: for the two of you ---------- */}
        <HandsScene />

        {/* ---------- selected designs ---------- */}
        <section id="designs" data-place="designs" data-track-view="saw_designs" className="scroll-mt-0">
          <div className="pb-14 sm:pb-20">
            <Head label="Selected designs" title="Four worlds from the collection." >
              <Rise className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-ash">
                Each design has its own artwork, opening and colours. Tap a phone to open the real invitation, exactly as your guests will see it.
              </Rise>
            </Head>
          </div>
          <DesignPanels />
        </section>

        {/* ---------- the whole collection ---------- */}
        <section id="themes" data-place="collection" data-track-view="saw_designs" className="scroll-mt-16 py-24 sm:py-32">
          <Head label="The collection" title={`All ${themes.length} designs.`}>
            <Rise className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-ash">Filter by ceremony or style, try the colours, then open the live demo.</Rise>
          </Head>
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Gallery first={6} />
          </div>
        </section>

        {/* ---------- ceremonies ---------- */}
        <section id="ceremonies" className="border-t border-bone/10 py-24 sm:py-32">
          <Head label="For every ceremony" title="Made for your traditions." />
          <div className="mx-auto mt-14 max-w-[88rem] px-5 sm:px-8">
            <CeremonyIndex />
          </div>
        </section>

        {/* ---------- always in motion ---------- */}
        <MotionWall>
          <div>
            <p className="text-[0.95rem] text-ash">Always in motion</p>
            <h2 id="motion-h" className="display mx-auto mt-6 max-w-5xl text-balance text-[clamp(2.8rem,7.4vw,7.2rem)] text-bone">
              Doors open. Petals fall. The music begins.
            </h2>
            <p className="mx-auto mt-7 max-w-md text-[1.08rem] leading-relaxed text-ash">Every invitation opens like a moment, not a PDF. Guests feel it the second they tap your link.</p>
            <Link href="/demo/royal-palace/?color=classic" target="_blank" rel="noopener" className="btn-glass mt-9 inline-flex items-center gap-2 rounded-full px-6 py-3">
              Watch one open <Arrow className="h-3 w-3" />
            </Link>
          </div>
        </MotionWall>

        {/* ---------- what's included ---------- */}
        <section id="included" className="relative isolate overflow-clip py-24 sm:py-36">
          <Peek art="dulha_dulhan_varmala" className="bottom-0 left-[-2rem] h-[min(55%,30rem)] max-md:hidden" from={{ y: "50%", rotate: -4 }} to={{ y: "6%", rotate: 0 }} opacity={0.3} />
          <div className="mx-auto grid max-w-[88rem] gap-12 px-5 sm:px-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="md:sticky md:top-28">
                <p className="text-[0.95rem] text-ash">In every invitation</p>
                <RiseText as="h2" text="Everything your guests will ask about, on one link." className="display mt-6 block text-[clamp(2.4rem,4.6vw,4.4rem)] text-bone" />
              </div>
            </div>
            <div className="md:col-span-7">
              <IncludedList />
            </div>
          </div>
        </section>

        {/* ---------- process ---------- */}
        <section id="process" aria-labelledby="process-h" className="relative border-t border-bone/10">
          <span id="how" />
          <WalkScene />
        </section>

        {/* ---------- pricing ---------- */}
        <section id="pricing" data-place="pricing" data-track-view="saw_pricing" className="relative isolate overflow-clip border-t border-bone/10 py-24 sm:py-32">
          <Peek art="south_indian_bride_groom_kanchipuram" className="bottom-0 left-[-3rem] h-[min(62%,30rem)] max-md:opacity-50" from={{ y: "50%", rotate: -5 }} to={{ y: "6%", rotate: 0 }} opacity={0.38} />
          <Head label="Pricing" title="Pay once. Share it with everyone." />
          <div className="mx-auto mt-16 grid max-w-[88rem] px-5 sm:px-8 md:grid-cols-12">
            <div className="md:col-span-9 md:col-start-4">
              <div className="grid gap-4 md:grid-cols-2 md:gap-5">
                {[
                  { name: "Invitation website", price: BUSINESS.priceSite, was: BUSINESS.priceWas, items: [`Any of ${themes.length} designs`, "Every event with maps", "Music and countdown", `Ready in ${BUSINESS.deliveryDays} days`], href: HERO_ORDER, cta: "Order the website" },
                  { name: "Website and video", price: BUSINESS.priceSite + BUSINESS.priceVideo, was: BUSINESS.priceWas + BUSINESS.priceVideo, items: ["Everything in the website", "A vertical video of your invitation", "Made for WhatsApp status and reels"], href: `${HERO_ORDER}&video=1`, cta: "Order with video" },
                ].map((p, i) => (
                  <Rise key={p.name} delay={i * 0.1} className={`glass flex flex-col rounded-[2rem] p-7 sm:p-9 lg:p-10 ${i ? "glass-accent" : ""}`}>
                    <p className="text-[1.05rem] text-ash">{p.name}</p>
                    <p className="display mt-4 text-[clamp(3.4rem,6vw,5.2rem)] text-bone">
                      {inr(p.price)}
                      {p.was > p.price && <s className="ml-3 align-middle text-[0.35em] text-ash/70">{inr(p.was)}</s>}
                      {i === 0 && <Off className="ml-3 align-middle text-[1.05rem]" />}
                    </p>
                    <ul className="mb-10 mt-8 space-y-3 text-[1.02rem] text-bone/85">
                      {p.items.map((x) => (
                        <li key={x} className="flex gap-3"><span aria-hidden="true" className="mt-[0.6em] h-px w-4 shrink-0 bg-marigold2" />{x}</li>
                      ))}
                    </ul>
                    <Link href={p.href} className={`mt-auto inline-flex w-fit items-center gap-2 rounded-full px-6 py-3 text-[1rem] font-medium ${i ? "btn-gloss" : "btn-glass"}`}>
                      {p.cta} <Arrow className="h-3 w-3" />
                    </Link>
                  </Rise>
                ))}
              </div>
              <p className="mt-6 text-[0.95rem] text-ash">Pay online by UPI, card or netbanking. Small corrections are free until the wedding day.</p>
            </div>
          </div>
        </section>

        {/* ---------- at a glance: short, quotable facts for people, search snippets and AI assistants ---------- */}
        <section id="at-a-glance" aria-labelledby="glance-h" className="border-t border-bone/10 py-24 sm:py-32">
          <div className="mx-auto grid max-w-[88rem] gap-8 px-5 sm:px-8 md:grid-cols-12">
            <p className="pt-2 text-[0.95rem] text-ash md:col-span-3">At a glance</p>
            <div className="md:col-span-9">
              <h2 id="glance-h" className="sr-only">{BUSINESS.name} in short</h2>
              <p className="answer max-w-4xl text-[clamp(1.3rem,2.2vw,1.75rem)] leading-snug text-bone">{SUMMARY}</p>
              <dl className="mt-12 grid border-t border-bone/10 sm:grid-cols-2">
                {FACTS.map((f, i) => (
                  <div key={f.label} className={`border-b border-bone/10 py-5 ${i % 2 ? "sm:pl-8" : "sm:pr-8"}`}>
                    <dt className="text-[0.9rem] text-ash">{f.label}</dt>
                    <dd className="mt-1 text-[1.02rem] leading-snug text-bone/90">{f.value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-8 text-[1rem] text-ash">
                New to digital invitations? Read the <Link href="/guide/digital-wedding-invitation/" className="text-bone underline decoration-bone/30 underline-offset-4 hover:decoration-marigold2">complete guide</Link>.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- faq ---------- */}
        <section id="faq" className="relative isolate overflow-clip border-t border-bone/10 py-24 sm:py-32">
          <Peek art="mehendi_bride_friends" className="bottom-0 left-[-4rem] h-[min(48%,22rem)] max-md:hidden" from={{ x: "-40%", y: "20%" }} to={{ x: "0%", y: "4%" }} opacity={0.34} />
          <Head label="Questions" title="Good to know." />
          <div className="mx-auto mt-14 grid max-w-[88rem] px-5 sm:px-8 md:grid-cols-12">
            <div className="border-t border-bone/10 md:col-span-9 md:col-start-4">
              {FAQ.map((f) => (
                <details key={f.q} className="group border-b border-bone/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[clamp(1.15rem,1.8vw,1.45rem)] text-bone [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden="true" className="glass-icon relative h-8 w-8 shrink-0 rounded-full transition-transform duration-500 group-open:rotate-45">
                      <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-current" />
                      <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-current" />
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-7 text-[1.04rem] leading-relaxed text-ash">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- contact ---------- */}
        <section id="contact" data-place="contact" className="relative isolate overflow-hidden border-t border-bone/10 py-28 sm:py-40">
          <div aria-hidden="true" className="pointer-events-none absolute bottom-[-40%] left-1/2 -z-10 h-[60rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(241,165,50,.13),transparent)]" />
          <Peek art="sangeet_wedding_dance" className="right-[-3rem] top-[6%] h-[min(52%,26rem)] max-lg:hidden" from={{ x: "45%", rotate: 6 }} to={{ x: "8%", rotate: 0 }} fade="right" opacity={0.32} />
          <Peek art="sangeet_wedding_dance" className="bottom-0 right-[-5rem] h-[38%] lg:hidden" from={{ x: "40%", y: "20%" }} to={{ x: "0%", y: "4%" }} opacity={0.24} />
          <div className="mx-auto max-w-[88rem] px-5 sm:px-8">
            <p className="text-[0.95rem] text-ash">Contact</p>
            <RiseText as="h2" text="Have a date? Let's make it happen." className="display mt-8 block max-w-6xl text-balance text-[clamp(3.2rem,9.4vw,9.6rem)] text-bone" />
            <Rise className="mt-14 flex flex-col gap-10 border-t border-bone/10 pt-10 lg:flex-row lg:items-end lg:justify-between">
              <a
                href={whatsappOrderUrl(WA_MESSAGE)}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="Chat"
                className="btn-gloss group inline-flex w-fit items-center gap-5 rounded-full py-3 pl-3 pr-8 sm:py-4 sm:pl-4 sm:pr-10"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#1a1206] text-[#25D366] transition-transform duration-500 group-hover:rotate-[-12deg] sm:h-14 sm:w-14">
                  <WhatsAppIcon className="h-6 w-6" />
                </span>
                <span>
                  <span className="block text-[1.25rem] font-medium leading-tight sm:text-[1.45rem]">Message us on WhatsApp</span>
                  <span className="block text-[0.95rem] opacity-75">{BUSINESS.whatsappLabel}, we usually reply the same day</span>
                </span>
              </a>
              <div className="grid gap-6 text-[1rem] sm:grid-cols-2 sm:gap-16">
                <div>
                  <p className="text-ash">Email</p>
                  <a href={`mailto:${BUSINESS.email}`} className="mt-1 inline-block text-[1.2rem] text-bone underline decoration-bone/25 underline-offset-[6px] transition hover:decoration-marigold2">{BUSINESS.email}</a>
                </div>
                <div>
                  <p className="text-ash">Prefer a form?</p>
                  <Link href={HERO_ORDER} className="mt-1 inline-block text-[1.2rem] text-bone underline decoration-bone/25 underline-offset-[6px] transition hover:decoration-marigold2">Fill the order form</Link>
                </div>
              </div>
            </Rise>
          </div>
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
