import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site/Chrome";
import { Bodoni_Moda, Geist } from "next/font/google";
import { whatsappOrderUrl } from "@/lib/site";

// Next.js counts this page as part of every other one, so its fonts must not be preloaded: invitations would download them too
const didone = Bodoni_Moda({ subsets: ["latin"], weight: "400", style: "normal", variable: "--font-didone", display: "swap", preload: false });
const ui = Geist({ subsets: ["latin"], variable: "--font-ui", display: "swap", preload: false });
const siteFonts = `${didone.variable} ${ui.variable}`;

export const metadata = { title: "Page not found · Softmond Weddings", robots: { index: false } };
export const viewport = { themeColor: "#0C0B0A" };

/** Any address that isn't a page: say so plainly, and point to the places people usually want */
export default function NotFound() {
  return (
    <div className={`site-theme theme-root min-h-screen ${siteFonts}`}>
      <SiteHeader />
      <main className="relative isolate overflow-clip">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/art/south_indian_wedding_walk_couple.webp"
          alt=""
          width={726}
          height={874}
          className="pointer-events-none absolute bottom-0 right-[-4rem] -z-10 h-[min(80%,38rem)] w-auto opacity-25 [mask-image:linear-gradient(to_top,transparent,#000_30%)] max-md:hidden"
        />
        <div className="mx-auto max-w-[88rem] px-5 pb-28 pt-20 sm:px-8 sm:pt-28">
          <p className="text-[0.95rem] text-ash">Page not found</p>
          <h1 className="display mt-6 max-w-[14ch] text-[clamp(2.8rem,7vw,6.4rem)] text-bone">This page isn’t here.</h1>
          <p className="mt-8 max-w-[34rem] text-[1.1rem] leading-relaxed text-ash">
            The link may be old or mistyped. Every design, with its live demo, is on the home page — and if you were sent a wedding invitation, ask the couple for their link again.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/" className="btn-gloss inline-flex items-center rounded-full px-6 py-3 text-[1rem] font-medium">
              Go to the home page
            </Link>
            <Link href="/#designs" className="btn-glass inline-flex items-center rounded-full px-6 py-3 text-[1rem]">
              See the designs
            </Link>
            <a href={whatsappOrderUrl("Hi Softmond! A link on your site didn't open for me.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-full py-3 text-[1rem] text-bone underline sm:px-4 decoration-bone/25 underline-offset-[6px] transition hover:decoration-marigold2">
              Ask us on WhatsApp
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
