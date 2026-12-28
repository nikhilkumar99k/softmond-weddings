import type { Metadata } from "next";
import Link from "next/link";
import { Off } from "@/components/Price";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site/Chrome";
import { BUSINESS, HERO_ORDER, inr, SITE_URL, whatsappOrderUrl } from "@/lib/site";
import { themes } from "@/lib/themes";
import { FACTS, SUMMARY } from "@/data/facts";
import Gallery from "@/components/site/Gallery";
import { Offer, StickyOrderBar } from "@/components/site/Landing";
import { siteFonts } from "@/lib/siteFonts";
import { Cursor, Rise, RiseText, SmoothScroll } from "@/components/site/home/motion";
import { HandsScene, Peek, ScrollProgress } from "@/components/site/home/Wedding";
import { FAQ, Questions } from "@/components/site/home/Faq";
import Head from "@/components/site/home/Head";
import HowItWorks from "@/components/site/home/HowItWorks";
import Reviews from "@/components/site/home/Reviews";
import { TrustList } from "@/components/site/Trust";
import { CeremonyIndex, CeremonyMarquee, DesignPanels, HeroDevice, IncludedList, MotionWall, ScrollLitText } from "@/components/site/home/Sections";

/** the browser bar matches the site (the root layout's red is for the invitations) */
export const viewport = { themeColor: "#0C0B0A" };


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


function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3 9 9 3M4 3h5v5" />
    </svg>
  );
}

const WA_MESSAGE = "Hi Softmond! I'd like to order a wedding invitation website. Here are our details:";

export default function Home() {
  return (
    <div className={`site-theme theme-root min-h-screen ${siteFonts}`}>
      <SmoothScroll />
      <Cursor />
      <ScrollProgress />
      <SiteHeader />
      <main className="overflow-x-clip">
        {/* ---------- hero: what it is, what it costs, the two ways on. No pictures before it, nothing to wait for ---------- */}
        <section data-place="hero" className="mx-auto max-w-[88rem] px-5 pt-4 sm:px-8 sm:pt-12 lg:pt-16">
          <Offer>
            <Link href="#designs" className="press inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-full border border-bone/30 px-3.5 text-bone sm:px-7">
              Designs dekhein
            </Link>
          </Offer>
        </section>

        {/* ---------- the designs, with filters ---------- */}
        <section id="designs" data-place="designs" data-track-view="saw_designs" aria-labelledby="designs-h" className="scroll-mt-16 pt-6 sm:pt-14">
          <span id="themes" className="block scroll-mt-16" />
          <div className="mx-auto max-w-[88rem] px-4 sm:px-8">
            <h2 id="designs-h" className="sr-only">All {themes.length} designs</h2>
            <Gallery first={8} />
          </div>
        </section>

        {/* ---------- pricing ---------- */}
        <section id="pricing" data-place="pricing" data-track-view="saw_pricing" className="relative isolate overflow-clip mt-16 border-t border-bone/10 py-16 sm:mt-24 sm:py-24">
          <Head label="Pricing" title="Pay once. Share it with everyone." />
          <div className="mx-auto mt-8 grid max-w-[88rem] px-5 sm:px-8 md:grid-cols-12">
            <div className="md:col-span-9 md:col-start-4">
              <div className="grid gap-4 md:grid-cols-2 md:gap-5">
                {[
                  { name: "Invitation website", price: BUSINESS.priceSite, was: BUSINESS.priceWas, items: [`Any of ${themes.length} designs`, "Every event with maps", "Music and countdown", `Ready in ${BUSINESS.deliveryDays} days`], href: HERO_ORDER, cta: "Order the website" },
                  { name: "Website and video", price: BUSINESS.priceSite + BUSINESS.priceVideo, was: BUSINESS.priceWas + BUSINESS.priceVideo, items: ["Everything in the website", "A vertical video of your invitation", "Made for WhatsApp status and reels"], href: `${HERO_ORDER}&video=1`, cta: "Order with video" },
                ].map((p, i) => (
                  <div key={p.name} className={`glass flex flex-col rounded-[2rem] p-7 sm:p-9 lg:p-10 ${i ? "glass-accent" : ""}`}>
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
                  </div>
                ))}
              </div>
              <TrustList className="mt-8" />
            </div>
          </div>
        </section>

        {/* ---------- reviews: hidden until there are real ones (src/data/reviews.ts) ---------- */}
        <Reviews />

        {/* ---------- how it works ---------- */}
        <section id="process" aria-labelledby="process-h" className="border-t border-bone/10 py-16 sm:py-24">
          <span id="how" />
          <HowItWorks />
        </section>

        {/* ---------- faq ---------- */}
        <section id="faq" className="relative isolate overflow-clip border-t border-bone/10 py-16 sm:py-24">
          <Head label="Questions" title="Good to know." />
          <div className="mx-auto mt-8 grid max-w-[88rem] px-5 sm:px-8 md:grid-cols-12">
            <div className="border-t border-bone/10 md:col-span-9 md:col-start-4">
              <Questions items={FAQ} />
            </div>
          </div>
        </section>

        {/* ==================== from here on: the longer, moving part of the page ==================== */}

        {/* ---------- every ceremony, gliding past (runs with the scroll) ---------- */}
        <CeremonyMarquee />

        {/* ---------- ceremonies ---------- */}
        <section id="ceremonies" className="border-t border-bone/10 py-24 sm:py-32">
          <Head label="For every ceremony" title="Made for your traditions." />
          <div className="mx-auto mt-14 max-w-[88rem] px-5 sm:px-8">
            <CeremonyIndex />
          </div>
        </section>

        {/* ---------- selected designs ---------- */}
        <section id="selected" data-place="selected-designs" className="border-t border-bone/10 pt-24 sm:pt-32">
          <div className="pb-14 sm:pb-20">
            <Head label="Selected designs" title="Four worlds from the collection." >
              <Rise className="mt-6 max-w-xl text-[1.08rem] leading-relaxed text-ash">
                Each design has its own artwork, opening and colours. Tap a phone to open the real invitation, exactly as your guests will see it.
              </Rise>
            </Head>
          </div>
          <DesignPanels />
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
                <div className="mt-14">
                  <HeroDevice />
                </div>
              </div>
            </div>
            <div className="md:col-span-7">
              <IncludedList />
            </div>
          </div>
        </section>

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
