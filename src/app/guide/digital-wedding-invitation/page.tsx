import type { Metadata } from "next";
import Link from "next/link";
import { Check, Flower2, X } from "lucide-react";
import { GoldDivider } from "@/components/Art";
import Price from "@/components/Price";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site/Chrome";
import { ceremonies } from "@/data/ceremonies";
import { BUSINESS, inr, SITE_URL } from "@/lib/site";
import { themes } from "@/lib/themes";

/**
 * /guide/digital-wedding-invitation/ — an answer-first guide. Every section opens with a short direct answer
 * (what Google's answer boxes and AI assistants quote), then the detail. Marked up as Article + HowTo + FAQPage.
 */

const PATH = "/guide/digital-wedding-invitation/";
const TITLE = "Digital Wedding Invitation: Complete Guide for Indian Weddings";
const DESCRIPTION = "What a digital wedding invitation is, PDF vs video vs website, what to include, when to send it on WhatsApp, how much it costs and how to make one — a practical guide for Indian weddings.";
const UPDATED = "2026-12-15";

export const viewport = { themeColor: "#FFFDFA" };
export const metadata: Metadata = {
  title: { absolute: `${TITLE} | ${BUSINESS.name}` },
  description: DESCRIPTION,
  keywords: ["digital wedding invitation", "how to make wedding invitation online", "wedding invitation on WhatsApp", "e-invite for wedding", "wedding invitation website", "what to write in wedding invitation", "when to send wedding invitation"],
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, type: "article", siteName: BUSINESS.name, images: [{ url: "/site/og.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: ["/site/og.jpg"] },
};

const COMPARE = [
  { row: "Opens straight from WhatsApp", pdf: true, video: true, site: true },
  { row: "Google Maps for every venue", pdf: false, video: false, site: true },
  { row: "Add to calendar", pdf: false, video: false, site: true },
  { row: "Greets each guest by name", pdf: false, video: false, site: true },
  { row: "Hindi / Punjabi switch", pdf: false, video: false, site: true },
  { row: "Can be updated after sending", pdf: false, video: false, site: true },
  { row: "Live countdown & music", pdf: false, video: "Music only", site: true },
  { row: "Works as WhatsApp status", pdf: false, video: true, site: "With video add-on" },
];

const INCLUDE = [
  "Both names, as you want them printed (and in Hindi or Punjabi if family will read it that way)",
  "The invocation you want at the top — Shri Ganesh, Bismillah, ੴ, a Bible verse — or none",
  "Every function with its date, start time and venue: Haldi, Mehendi, Sangeet, Nikah, Anand Karaj, wedding, reception",
  "A Google Maps link for each venue, not just the address",
  "Both families: parents, and grandparents whose blessings you want to mention",
  "One or two contact numbers for guests with questions",
  "Dress code or theme, if there is one",
  "A wedding hashtag, if you want guests' photos in one place",
];

const STEPS = [
  { name: "Choose a design", text: "Open the live demos and pick a design that suits the wedding — Hindu, Nikah, Punjabi, Christian, South Indian or modern — and a colour." },
  { name: "Collect your details", text: "Gather names, parents, every function with date, time and venue, contact numbers and any photos. The order form asks for each one in turn." },
  { name: "Place the order", text: `Fill the order form (about 10 minutes) or send the details on WhatsApp, and pay ${inr(BUSINESS.priceSite)} by UPI, card or netbanking.` },
  { name: "Check the preview", text: "You get a private preview link on WhatsApp. Ask for any changes — spelling, timings, order of events." },
  { name: "Share the link", text: `Within ${BUSINESS.deliveryDays} days you get your final link. Send it on WhatsApp; add ?to=Guest Name to greet each family by name.` },
];

const FAQ = [
  { q: "What is a digital wedding invitation?", a: "A digital wedding invitation is an invitation sent on the phone instead of on paper — as a PDF, a video or a website link. A wedding invitation website is the most complete kind: one link that shows every event with maps, both families, a countdown and music." },
  { q: "Is it okay to send a wedding invitation on WhatsApp?", a: "Yes. Most Indian families now send invitations on WhatsApp, often alongside a few printed cards for elders. A personal message with the link, addressed to the family by name, keeps it respectful." },
  { q: "When should I send the wedding invitation?", a: "Send the invitation 4 to 6 weeks before the wedding, and a save-the-date 2 to 3 months before for guests who must travel. A short reminder a week before the first function helps." },
  { q: "How much does a wedding invitation website cost?", a: `At ${BUSINESS.name} a wedding invitation website costs ${inr(BUSINESS.priceSite)} one-time, ready in ${BUSINESS.deliveryDays} days. A vertical video for WhatsApp status is ${inr(BUSINESS.priceVideo)} extra.` },
  { q: "Can the invitation be in Hindi?", a: "Yes. A website invitation can switch between English and Hindi (or Punjabi) with one tap, so elders and younger guests each read it in their own language." },
  { q: "Do guests need to install an app?", a: "No. The link opens in the phone's browser straight from WhatsApp, on Android and iPhone." },
  { q: "Can I change the invitation after sending it?", a: "With a website, yes — if a time or venue changes, the same link is updated and every guest sees the new details. A PDF or video has to be made and sent again." },
];

function Answer({ children }: { children: React.ReactNode }) {
  return <p className="answer rounded-2xl border-l-4 border-gold bg-ivory/90 px-5 py-4 font-serif text-xl leading-relaxed text-ink">{children}</p>;
}

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <Check className="mx-auto h-5 w-5 text-[#1E9E55]" aria-label="Yes" />;
  if (v === false) return <X className="mx-auto h-5 w-5 text-ink-soft/60" aria-label="No" />;
  return <span className="font-serif text-sm leading-tight text-ink-soft sm:text-base">{v}</span>;
}

export default function GuidePage() {
  const url = `${SITE_URL}${PATH}`;
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: TITLE,
        description: DESCRIPTION,
        url,
        mainEntityOfPage: url,
        datePublished: UPDATED,
        dateModified: UPDATED,
        inLanguage: "en-IN",
        image: `${SITE_URL}/site/og.jpg`,
        author: { "@id": `${SITE_URL}/#org` },
        publisher: { "@id": `${SITE_URL}/#org` },
        speakable: { "@type": "SpeakableSpecification", cssSelector: [".answer"] },
      },
      {
        "@type": "HowTo",
        name: "How to make a digital wedding invitation",
        totalTime: `P${BUSINESS.deliveryDays}D`,
        estimatedCost: { "@type": "MonetaryAmount", currency: "INR", value: BUSINESS.priceSite },
        step: STEPS.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: s.text, url: `${url}#step-${i + 1}` })),
      },
      { "@type": "FAQPage", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Guide", item: url },
        ],
      },
    ],
  };

  const h2 = "mt-14 font-serif text-[clamp(1.7rem,4vw,2.4rem)] font-normal leading-tight text-ink";
  const para = "mt-4 font-serif text-lg leading-relaxed text-ink-soft sm:text-xl";

  return (
    <div className="site-theme theme-root min-h-screen">
      <SiteHeader />
      <main className="texture-buti px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        <article className="mx-auto max-w-3xl">
          <nav aria-label="Breadcrumb" className="text-center font-display text-[0.68rem] uppercase tracking-[0.18em] text-ink-soft">
            <Link href="/" className="hover:text-maroon">Home</Link> <span aria-hidden="true">/</span> <span className="text-maroon">Guide</span>
          </nav>
          <header className="mt-6 text-center">
            <p className="eyebrow">The guide</p>
            <h1 className="mt-4 text-balance font-serif text-[clamp(2.2rem,6vw,3.8rem)] font-normal leading-[1.06] text-ink">Digital wedding invitation: the complete guide</h1>
            <p className="mt-3 font-display text-[0.7rem] uppercase tracking-[0.18em] text-ink-soft">
              By {BUSINESS.name} · Updated <time dateTime={UPDATED}>15 December 2026</time>
            </p>
            <GoldDivider className="mx-auto mt-5 w-48" />
          </header>

          <section aria-labelledby="short" className="mt-10">
            <h2 id="short" className="sr-only">In short</h2>
            <Answer>
              <b className="font-medium">In short:</b> a digital wedding invitation is sent on the phone instead of on paper. The most useful kind is a wedding invitation website — one WhatsApp link with every event, Google Maps, both families, a countdown and music, in English and Hindi. {BUSINESS.name} makes them for <Price amount={BUSINESS.priceSite} />, ready in {BUSINESS.deliveryDays} days.
            </Answer>
          </section>

          <h2 className={h2}>What is a wedding invitation website?</h2>
          <Answer>A wedding invitation website is a one-page site made for one wedding. Guests open it from a WhatsApp link and see every function, its venue on Google Maps, both families and a live countdown — no app needed.</Answer>
          <p className={para}>
            Unlike a PDF or a video, it is interactive: one tap opens directions or saves the event to the guest&apos;s calendar, the language switches between English and हिंदी, and the link can greet each family by name. If a time or venue changes, the same link is updated, so nobody is left with old details.
          </p>

          <h2 className={h2}>PDF vs video vs website invitation</h2>
          <Answer>A PDF is the simplest, a video looks best on WhatsApp status, and a website is the most useful for guests — it is the only one with maps, calendar, guest names and updates.</Answer>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-gold/35 bg-ivory">
            <table className="w-full table-fixed text-left">
              <caption className="sr-only">Comparison of PDF, video and website wedding invitations</caption>
              <thead className="font-display text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft">
                <tr className="border-b border-gold/30">
                  <th scope="col" className="w-[44%] px-3 py-3 sm:px-4">Feature</th>
                  <th scope="col" className="px-1 py-3 text-center">PDF</th>
                  <th scope="col" className="px-1 py-3 text-center">Video</th>
                  <th scope="col" className="px-1 py-3 text-center text-maroon">Website</th>
                </tr>
              </thead>
              <tbody className="font-serif text-base text-ink sm:text-lg">
                {COMPARE.map((r) => (
                  <tr key={r.row} className="border-b border-gold/15 last:border-0">
                    <th scope="row" className="px-3 py-3 font-normal leading-snug sm:px-4">{r.row}</th>
                    <td className="px-1 py-3 text-center"><Cell v={r.pdf} /></td>
                    <td className="px-1 py-3 text-center"><Cell v={r.video} /></td>
                    <td className="px-1 py-3 text-center"><Cell v={r.site} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className={h2}>What to include in a wedding invitation</h2>
          <Answer>Include both names, every function with date, time and venue, a map for each venue, both families, and a contact number — plus the invocation your family uses at the top.</Answer>
          <ul className="mt-6 space-y-3">
            {INCLUDE.map((x) => (
              <li key={x} className="flex items-start gap-3 font-serif text-lg leading-relaxed text-ink">
                <Check className="mt-1.5 h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" /> {x}
              </li>
            ))}
          </ul>

          <h2 className={h2}>How to make a digital wedding invitation</h2>
          <Answer>Choose a design, collect your details, place the order, check the private preview, then share the final link on WhatsApp — {BUSINESS.deliveryDays} days from order to link.</Answer>
          <ol className="mt-6 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.name} id={`step-${i + 1}`} className="flex gap-4 rounded-2xl border border-gold/30 bg-ivory/80 px-5 py-4">
                <span className="font-display text-2xl font-light text-maroon">0{i + 1}</span>
                <div>
                  <h3 className="font-serif text-xl text-ink">{s.name}</h3>
                  <p className="mt-1 font-serif text-lg leading-relaxed text-ink-soft">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2 className={h2}>When to send it, and how</h2>
          <Answer>Send the invitation 4 to 6 weeks before the wedding, with a save-the-date 2 to 3 months ahead for guests who travel, and a reminder a week before the first function.</Answer>
          <p className={para}>
            Send it from your own number with a short personal line — &ldquo;Sharma ji, aap sabhi ko hamari shaadi mein zaroor aana hai&rdquo; — rather than forwarding the bare link. For elders, the Hindi version or a printed card alongside the link is a kind touch. A personal link (…?to=Sharma Ji) makes each family feel invited by name.
          </p>

          <h2 className={h2}>Designs for every kind of wedding</h2>
          <p className={para}>Each kind of wedding has its own designs, wording and invocation:</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {ceremonies.map((c) => (
              <li key={c.slug}>
                <Link href={`/designs/${c.slug}/`} className="inline-block rounded-full border border-gold/50 bg-ivory/70 px-4 py-2 font-serif text-lg text-ink hover:border-maroon/60 hover:text-maroon">{c.h1}</Link>
              </li>
            ))}
            <li>
              <Link href="/#themes" className="inline-block rounded-full border border-maroon bg-maroon px-4 py-2 font-serif text-lg text-ivory">All {themes.length} designs</Link>
            </li>
          </ul>

          <h2 className={h2}>Questions people ask</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group rounded-2xl border border-gold/35 bg-ivory px-6 py-4 open:shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl text-ink">
                  <h3 className="font-normal">{f.q}</h3>
                  <Flower2 className="h-5 w-5 shrink-0 text-gold-deep transition duration-300 group-open:rotate-90" aria-hidden="true" />
                </summary>
                <p className="mt-3 font-serif text-lg leading-relaxed text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>

          <div className="mt-14 rounded-[2rem] border border-gold/40 bg-champagne/50 px-6 py-10 text-center">
            <p className="font-script text-[clamp(2.2rem,7vw,3.4rem)] leading-tight text-maroon">Make yours</p>
            <p className="mt-2 font-serif text-lg text-ink-soft">{themes.length} designs · English + हिंदी · ready in {BUSINESS.deliveryDays} days</p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link href="/order/" className="btn-primary w-full sm:w-auto">Order now · <Price amount={BUSINESS.priceSite} /></Link>
              <Link href="/#themes" className="btn-outline w-full !bg-transparent sm:w-auto">See the live demos</Link>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter />
      <WhatsAppFab />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
