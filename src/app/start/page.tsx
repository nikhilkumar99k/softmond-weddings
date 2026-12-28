import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { TemplateCard } from "@/components/site/Gallery";
import { Offer, StickyOrderBar } from "@/components/site/Landing";
import { FAQ, Questions } from "@/components/site/home/Faq";
import Head from "@/components/site/home/Head";
import HowItWorks from "@/components/site/home/HowItWorks";
import Reviews from "@/components/site/home/Reviews";
import { TrustList } from "@/components/site/Trust";
import { HERO_ORDER } from "@/lib/site";
import { siteFonts } from "@/lib/siteFonts";
import { themeById, themes } from "@/lib/themes";
import type { ThemeId } from "@/lib/types";

/**
 * The page Instagram ads open: the offer, four designs, how it works and the common questions, with no scroll effects and
 * nothing to wait for. Not in the sitemap and hidden from search, so it never competes with the home page.
 * The ad's utm_ tags are kept for the order: see lib/source.ts.
 */
export const viewport = { themeColor: "#0C0B0A" };

export const metadata: Metadata = {
  title: "Wedding invitation website, aapke naam ke saath | Softmond Weddings",
  robots: { index: false, follow: true },
};

/** the designs the ad page shows: change them here (any ids from lib/themes.ts, an even number looks best) */
const DESIGNS: ThemeId[] = ["royal-palace", "crimson-stage", "nikah", "phulkari"];
const ASKED = ["included", "order", "when", "changes", "private"];

export default function Start() {
  return (
    <div className={`site-theme theme-root min-h-screen ${siteFonts}`}>
      <SiteHeader />
      <main className="overflow-x-clip">
        <section data-place="hero" className="mx-auto max-w-[88rem] px-5 pt-4 sm:px-8 sm:pt-12 lg:pt-16">
          <Offer>
            <Link href={HERO_ORDER} className="press inline-flex min-h-[50px] items-center justify-center whitespace-nowrap rounded-full border border-[#F1A532]/70 px-6 text-[#F6D9A8] sm:px-9">
              Order
            </Link>
          </Offer>
        </section>

        <section id="designs" data-place="designs" data-track-view="saw_designs" aria-labelledby="designs-h" className="mx-auto max-w-[88rem] scroll-mt-16 px-4 pt-8 sm:px-8 sm:pt-16">
          <h2 id="designs-h" className="px-1 text-[1.15rem] text-bone sm:text-[1.5rem]">Demo kholein aur design chunein</h2>
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-9 sm:mt-7 sm:gap-x-6 lg:grid-cols-4">
            {DESIGNS.map((id, i) => {
              const t = themeById(id)!;
              return <TemplateCard key={id} t={t} i={themes.indexOf(t)} eager={i < 2} />;
            })}
          </div>
          <div className="mt-9 text-center">
            <Link href="/#designs" className="btn-outline min-h-[50px] w-full sm:w-auto sm:px-10">
              Sabhi {themes.length} designs dekhein
            </Link>
          </div>
        </section>

        <section id="process" aria-labelledby="process-h" className="mt-14 border-t border-bone/10 py-14 sm:mt-20 sm:py-20">
          <HowItWorks />
          <div className="mx-auto mt-8 grid max-w-[88rem] px-5 sm:px-8 md:grid-cols-12">
            <TrustList className="md:col-span-9 md:col-start-4" />
          </div>
        </section>

        <Reviews />

        <section id="faq" data-place="faq" className="border-t border-bone/10 py-14 sm:py-20">
          <Head label="Questions" title="Good to know." />
          <div className="mx-auto mt-6 grid max-w-[88rem] px-5 sm:px-8 md:grid-cols-12">
            <div className="border-t border-bone/10 md:col-span-9 md:col-start-4">
              <Questions items={FAQ.filter((f) => ASKED.includes(f.id))} />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
      <StickyOrderBar />
    </div>
  );
}
