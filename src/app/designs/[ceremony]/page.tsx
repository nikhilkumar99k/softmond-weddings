import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Flower2 } from "lucide-react";
import { GoldDivider } from "@/components/Art";
import Price from "@/components/Price";
import { Reveal } from "@/components/ui";
import WhatsAppIcon from "@/components/WhatsAppIcon";
import { SiteFooter, SiteHeader, WhatsAppFab } from "@/components/site/Chrome";
import { TemplateCard } from "@/components/site/Gallery";
import { ceremonies, ceremonyBySlug } from "@/data/ceremonies";
import { BUSINESS, SITE_URL, whatsappOrderUrl } from "@/lib/site";
import { themes } from "@/lib/themes";

/** /designs/<ceremony>/ — a landing page per kind of wedding (data: src/data/ceremonies.ts) */
export const dynamicParams = false;
export const viewport = { themeColor: "#FFFDFA" };

export function generateStaticParams() {
  return ceremonies.map((c) => ({ ceremony: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ ceremony: string }> }): Promise<Metadata> {
  const c = ceremonyBySlug((await params).ceremony);
  if (!c) return {};
  const url = `/designs/${c.slug}/`;
  const image = `/themes/${(c.tag ? themes.find((t) => t.tags.includes(c.tag!)) : themes[0])?.id ?? themes[0].id}.jpg`;
  return {
    title: { absolute: c.title },
    description: c.description,
    keywords: c.keywords,
    alternates: { canonical: url },
    openGraph: { title: c.title, description: c.description, url, type: "website", siteName: BUSINESS.name, images: [{ url: "/site/og.jpg", width: 1200, height: 630 }, { url: image }] },
    twitter: { card: "summary_large_image", title: c.title, description: c.description, images: ["/site/og.jpg"] },
  };
}

export default async function CeremonyPage({ params }: { params: Promise<{ ceremony: string }> }) {
  const c = ceremonyBySlug((await params).ceremony);
  if (!c) notFound();
  const designs = c.tag ? themes.filter((t) => t.tags.includes(c.tag!)) : themes;
  const others = ceremonies.filter((x) => x.slug !== c.slug);
  const url = `${SITE_URL}/designs/${c.slug}/`;

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: c.h1, item: url },
        ],
      },
      {
        "@type": "ItemList",
        name: `${c.h1} designs`,
        itemListElement: designs.map((t, i) => ({ "@type": "ListItem", position: i + 1, name: t.name, url: `${SITE_URL}/demo/${t.id}/`, image: `${SITE_URL}/themes/${t.id}.jpg` })),
      },
      {
        "@type": "Service",
        name: c.h1,
        description: c.description,
        provider: { "@id": `${SITE_URL}/#org` },
        areaServed: "IN",
        offers: { "@type": "Offer", price: BUSINESS.priceSite, priceCurrency: "INR", url: `${SITE_URL}/order/` },
      },
      { "@type": "FAQPage", mainEntity: c.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };

  return (
    <div className="site-theme theme-root min-h-screen">
      <SiteHeader />
      <main>
        {/* ---------- what this page is about ---------- */}
        <section className="texture-buti px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <nav aria-label="Breadcrumb" className="font-display text-[0.68rem] uppercase tracking-[0.18em] text-ink-soft">
              <Link href="/" className="hover:text-maroon">Home</Link> <span aria-hidden="true">/</span> <span className="text-maroon">{c.label}</span>
            </nav>
            <p className="eyebrow mt-6">{c.eyebrow}</p>
            <h1 className="mt-4 text-balance font-serif text-[clamp(2.3rem,6vw,4rem)] font-normal leading-[1.05] text-ink">{c.h1}</h1>
            {c.native && <p className="mt-3 font-deva text-xl text-maroon">{c.native}</p>}
            <GoldDivider className="mx-auto mt-5 w-48" />
            <p className="answer mt-6 rounded-2xl border-l-4 border-gold bg-ivory/90 px-5 py-4 text-left font-serif text-lg leading-relaxed text-ink sm:text-xl">
              <b className="font-medium">In short:</b> {c.description}
            </p>
            <div className="mt-6 space-y-4 text-left font-serif text-lg leading-relaxed text-ink-soft sm:text-center sm:text-xl">
              {c.intro.map((p) => (
                <p key={p.slice(0, 20)}>{p}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <Link href={`/order/${designs[0] ? `?theme=${designs[0].id}` : ""}`} className="btn-primary w-full sm:w-auto">
                Order now · <Price amount={BUSINESS.priceSite} />
              </Link>
              <a href={whatsappOrderUrl(`Hi Softmond! I'd like a ${c.label} wedding invitation website.`)} target="_blank" rel="noopener noreferrer" className="btn-outline w-full !bg-transparent sm:w-auto">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Ask on WhatsApp
              </a>
            </div>
            <p className="mt-4 font-display text-[0.68rem] uppercase tracking-[0.18em] text-ink-soft">Ready in {BUSINESS.deliveryDays} days · No app for guests · Free small corrections</p>
          </div>
        </section>

        {/* ---------- the designs ---------- */}
        <section className="border-y border-gold/25 bg-ivory-deep/40 px-4 py-14 sm:px-6 sm:py-20" aria-labelledby="designs-h">
          <div className="mx-auto max-w-6xl">
            <h2 id="designs-h" className="text-center font-serif text-[clamp(1.9rem,4.6vw,3rem)] font-normal text-ink">
              {designs.length} {c.tag ? c.label : ""} {designs.length === 1 ? "design" : "designs"} — <em className="font-script not-italic gold-foil">tap to open the live demo</em>
            </h2>
            <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-8 sm:gap-y-16 lg:grid-cols-3">
              {designs.map((t, i) => (
                <TemplateCard key={t.id} t={t} i={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------- what's included ---------- */}
        <section className="px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-center font-serif text-[clamp(1.9rem,4.6vw,3rem)] font-normal text-ink">
              Made for your <em className="font-script not-italic gold-foil">{c.label === "For WhatsApp" ? "guests" : `${c.label} wedding`}</em>
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {c.points.map((p, i) => (
                <Reveal key={p.title} delay={(i % 2) * 0.06} className="rounded-2xl border border-gold/35 bg-ivory/80 px-6 py-5">
                  <h3 className="flex items-center gap-2 font-serif text-xl text-ink">
                    <Check className="h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" /> {p.title}
                  </h3>
                  <p className="mt-2 font-serif text-lg leading-relaxed text-ink-soft">{p.text}</p>
                </Reveal>
              ))}
            </div>
            <ol className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-3">
              {["Pick a design and open its live demo", "Fill the order form or send details on WhatsApp", `Get a private preview, then your link in ${BUSINESS.deliveryDays} days`].map((x, i) => (
                <li key={x} className="rounded-2xl bg-champagne/50 px-5 py-5 text-center">
                  <span className="font-display text-2xl font-light text-maroon">0{i + 1}</span>
                  <p className="mt-2 font-serif text-lg text-ink">{x}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- questions ---------- */}
        <section className="texture-jaali bg-ivory-deep/50 px-4 py-14 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center font-serif text-[clamp(1.9rem,4.6vw,3rem)] font-normal text-ink">
              Good to <em className="font-script not-italic gold-foil">know</em>
            </h2>
            <div className="mt-10 space-y-3">
              {c.faq.map((f) => (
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

        {/* ---------- the other ceremonies ---------- */}
        <section className="px-4 py-14 sm:px-6 sm:py-16">
          <div className="mx-auto max-w-4xl text-center">
            <p className="eyebrow">More invitations</p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2">
              {others.map((o) => (
                <li key={o.slug}>
                  <Link href={`/designs/${o.slug}/`} className="inline-block rounded-full border border-gold/50 bg-ivory/70 px-4 py-2.5 font-serif text-lg text-ink hover:border-maroon/60 hover:text-maroon">
                    {o.h1}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#themes" className="inline-block rounded-full border border-maroon bg-maroon px-4 py-2.5 font-serif text-lg text-ivory">All {themes.length} designs</Link>
              </li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
      <WhatsAppFab />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
