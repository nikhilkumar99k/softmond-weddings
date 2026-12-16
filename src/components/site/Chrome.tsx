import Link from "next/link";
import { ceremonies } from "@/data/ceremonies";
import { BUSINESS, HERO_ORDER, whatsappOrderUrl } from "@/lib/site";
import WhatsAppIcon from "../WhatsAppIcon";

export { Logo, SiteHeader } from "./Header";

const SOCIAL = [
  { href: BUSINESS.instagram, label: "Instagram" },
  { href: BUSINESS.linkedin, label: "LinkedIn" },
  { href: BUSINESS.facebook, label: "Facebook" },
  { href: BUSINESS.pinterest, label: "Pinterest" },
];

/** Quiet, editorial footer: three short columns, the wordmark set huge, then the socials */
export function SiteFooter() {
  return (
    <footer className="relative isolate overflow-hidden border-t border-bone/10 bg-night px-5 pb-28 pt-16 text-bone sm:px-8 md:pb-24">
      <div className="mx-auto max-w-[88rem]">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="max-w-sm text-[1.05rem] leading-relaxed text-ash">
              Personalised wedding invitation websites for Indian weddings, designed and built by Softmond. One link for every guest.
            </p>
            <a href={`mailto:${BUSINESS.email}`} className="mt-6 inline-block text-lg text-bone underline decoration-bone/25 underline-offset-[6px] transition hover:decoration-marigold2">
              {BUSINESS.email}
            </a>
          </div>
          <div className="md:col-span-4">
            <p className="text-sm text-ash">Designs by ceremony</p>
            <ul className="mt-3 text-[0.98rem] md:mt-4 md:space-y-2">
              {ceremonies.map((c) => (
                <li key={c.slug}>
                  <Link href={`/designs/${c.slug}/`} className="inline-block py-[5px] text-bone/85 transition hover:text-marigold2 md:py-0">{c.h1}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <p className="text-sm text-ash">Studio</p>
            <ul className="mt-3 text-[0.98rem] md:mt-4 md:space-y-2">
              <li><Link href={HERO_ORDER} className="inline-block py-[5px] text-bone/85 transition hover:text-marigold2 md:py-0">Order your invitation</Link></li>
              <li><Link href="/guide/digital-wedding-invitation/" className="inline-block py-[5px] text-bone/85 transition hover:text-marigold2 md:py-0">Guide to digital invitations</Link></li>
              <li><Link href="/policies/" className="inline-block py-[5px] text-bone/85 transition hover:text-marigold2 md:py-0">Refund, privacy &amp; terms</Link></li>
              <li>
                <a href={whatsappOrderUrl("Hi Softmond! I have a question about the wedding invitation website.")} target="_blank" rel="noopener noreferrer" className="inline-block py-[5px] text-bone/85 transition hover:text-marigold2 md:py-0">
                  WhatsApp {BUSINESS.whatsappLabel}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p aria-hidden="true" className="display mt-20 select-none whitespace-nowrap text-[clamp(4.5rem,17.5vw,17rem)] leading-[0.8] text-bone/[0.07]">
          Softmond
        </p>

        <div className="mt-8 flex flex-col gap-4 border-t border-bone/10 pt-6 text-sm text-ash sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Softmond. Made in India.</p>
          <ul className="-my-2 flex flex-wrap gap-x-6">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-block py-2 transition hover:text-bone">{s.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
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
      data-place="fab"
      className={`glass press fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full text-[#25D366] hover:bg-[#25D366] hover:text-white ${className}`}
    >
      <WhatsAppIcon className="h-6 w-6" />
    </a>
  );
}
