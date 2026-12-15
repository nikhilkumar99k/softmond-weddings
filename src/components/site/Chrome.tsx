import Link from "next/link";
import { ceremonies } from "@/data/ceremonies";
import { Mail } from "lucide-react";
import { BUSINESS, whatsappOrderUrl } from "@/lib/site";
import InstagramIcon from "../InstagramIcon";
import PinterestIcon from "../PinterestIcon";
import WhatsAppIcon from "../WhatsAppIcon";

/** Softmond's circle mark in gold (as on softmond.com) + "Softmond" wordmark: script S (the clear one) + serif rest */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group flex shrink-0 items-center gap-1.5 text-maroon sm:gap-2 ${className}`} aria-label="Softmond Weddings — home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/site/mark-gold.png" alt="" width={34} height={34} className="h-7 w-7 shrink-0 transition-transform duration-500 group-hover:rotate-12 sm:h-[34px] sm:w-[34px]" />
      <span className="flex items-baseline gap-1 sm:gap-1.5">
        <span className="font-script text-[1.7rem] leading-none sm:text-3xl">Softmond</span>
        <span className="font-display text-[0.58rem] uppercase tracking-[0.2em] text-gold-deep sm:text-[0.62rem] sm:tracking-[0.3em]">Weddings</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-ivory/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-6 font-display text-xs uppercase tracking-[0.16em] text-ink-soft md:flex">
          <Link href="/#themes" className="hover:text-maroon">Designs</Link>
          <Link href="/#how" className="hover:text-maroon">How it works</Link>
          <Link href="/#pricing" className="hover:text-maroon">Pricing</Link>
          <Link href="/#faq" className="hover:text-maroon">FAQ</Link>
          <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" aria-label={`${BUSINESS.name} on Instagram`} title={`${BUSINESS.instagramHandle} on Instagram`} className="hover:text-maroon">
            <InstagramIcon className="h-[18px] w-[18px]" />
          </a>
        </nav>
        <Link href="/order" className="btn-primary whitespace-nowrap !px-3.5 !py-2.5 !text-[0.66rem] !tracking-[0.14em] sm:!px-5 sm:!text-[0.68rem] sm:!tracking-[0.2em]">
          Order now
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="texture-jaali border-t border-gold/30 bg-champagne/60 px-4 pb-24 pt-14 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs font-serif text-base leading-relaxed text-ink-soft">
            Personalised wedding invitation websites for Indian weddings — one beautiful link for every guest.
          </p>
        </div>
        <div>
          <p className="eyebrow">Talk to us</p>
          <ul className="mt-3 space-y-2 font-serif text-lg text-ink">
            <li>
              <a href={whatsappOrderUrl("Hi Softmond! I have a question about the wedding invitation website.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-maroon">
                <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> {BUSINESS.whatsappLabel}
              </a>
            </li>
            <li>
              <a href={`mailto:${BUSINESS.email}`} className="inline-flex items-center gap-2 hover:text-maroon">
                <Mail className="h-4 w-4 text-gold-deep" aria-hidden="true" /> {BUSINESS.email}
              </a>
            </li>
            <li>
              <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-maroon">
                <InstagramIcon className="h-4 w-4 text-[#C13584]" /> {BUSINESS.instagramHandle}
              </a>
            </li>
            <li>
              <a href={BUSINESS.pinterest} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-maroon">
                <PinterestIcon className="h-4 w-4 text-[#E60023]" /> Pinterest
              </a>
            </li>
          </ul>
        </div>
        <div>
          <p className="eyebrow">Explore</p>
          <ul className="mt-3 space-y-2 font-serif text-lg text-ink">
            <li><Link href="/#themes" className="hover:text-maroon">Themes &amp; live demos</Link></li>
            {ceremonies.map((c) => (
              <li key={c.slug}><Link href={`/designs/${c.slug}/`} className="hover:text-maroon">{c.h1}</Link></li>
            ))}
            <li><Link href="/order" className="hover:text-maroon">Order your invitation</Link></li>
            <li><Link href="/guide/digital-wedding-invitation/" className="hover:text-maroon">Guide: digital wedding invitations</Link></li>
            <li><Link href="/policies" className="hover:text-maroon">Refund, privacy &amp; terms</Link></li>
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-12 max-w-6xl border-t border-gold/25 pt-6 text-center font-display text-[0.7rem] uppercase tracking-[0.2em] text-ink-soft">
        © {new Date().getFullYear()} Softmond · Made with love in India
      </p>
    </footer>
  );
}

/** Round WhatsApp button, bottom-right on every shop page */
export function WhatsAppFab({ message = "Hi Softmond! I'd like a wedding invitation website.", className = "" }: { message?: string; className?: string }) {
  return (
    <a
      href={whatsappOrderUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className={`fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-10px_rgba(0,0,0,.45)] transition hover:-translate-y-0.5 hover:scale-105 ${className}`}
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
