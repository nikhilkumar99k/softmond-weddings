import type { Metadata, Viewport } from "next";
import { Amita, Baloo_Paaji_2, Bodoni_Moda, Cinzel, EB_Garamond, IM_Fell_English, Italiana, Jost, Limelight, Noto_Serif_Gurmukhi, Parisienne, Pinyon_Script, Rozha_One, Tiro_Devanagari_Hindi, Yatra_One } from "next/font/google";
import localFont from "next/font/local";
import { BUSINESS, GA_ID, inr, SITE_URL } from "@/lib/site";
import { themes } from "@/lib/themes";
import { TRACKED } from "@/lib/track";
import Analytics from "@/components/Analytics";
import "./globals.css";

// Nothing here is preloaded: a page downloads a face only when it shows text in it. The invitations ask for their main faces
// early (src/lib/inviteFonts.ts), Softmond's own pages for theirs (src/lib/siteFonts.ts).
const serif = EB_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap", preload: false });
// Curvy, light calligraphy for names & headings
const script = Parisienne({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap", preload: false });
// Parisienne's capital S reads like a loop, so only the letter "S" comes from Great Vibes (clear, still calligraphic)
const scriptS = localFont({
  src: "./fonts/GreatVibes-S.woff2",
  variable: "--font-script-s",
  display: "swap",
  preload: false,
  adjustFontFallback: false, // no fallback face: it would cover every letter and hide Parisienne
  declarations: [{ prop: "unicode-range", value: "U+0053" }],
});
// Clean modern sans for small labels & buttons
// variable font (covers 300–500): Google serves plain .woff2 files for it, which the build needs
const display = Jost({ subsets: ["latin"], variable: "--font-display", display: "swap", preload: false });
// Calligraphic Devanagari to match Parisienne in Hindi mode
const scriptHi = Amita({ subsets: ["devanagari", "latin"], weight: ["400", "700"], variable: "--font-script-hi", display: "swap", preload: false });
// Gurmukhi for Punjabi invitations: a book serif for text, a rounded display face for names & headings
const guru = Noto_Serif_Gurmukhi({ subsets: ["gurmukhi"], weight: ["400", "500"], variable: "--font-guru", display: "swap", preload: false });
const scriptPa = Baloo_Paaji_2({ subsets: ["gurmukhi"], weight: ["500"], variable: "--font-script-pa", display: "swap", preload: false });
const deva = Tiro_Devanagari_Hindi({ subsets: ["devanagari", "latin"], weight: "400", variable: "--font-deva", display: "swap", preload: false });

// One voice for the names and headings of each world (src/components/world); a browser fetches only the one it shows
const rozha = Rozha_One({ subsets: ["latin", "devanagari"], weight: "400", variable: "--font-rozha", display: "swap", preload: false });
const yatra = Yatra_One({ subsets: ["latin", "devanagari"], weight: "400", variable: "--font-yatra", display: "swap", preload: false });
const bodoni = Bodoni_Moda({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-bodoni", display: "swap", preload: false });
const fell = IM_Fell_English({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-fell", display: "swap", preload: false });
const italiana = Italiana({ subsets: ["latin"], weight: "400", variable: "--font-italiana", display: "swap", preload: false });
const cinzel = Cinzel({ subsets: ["latin"], weight: "400", variable: "--font-cinzel", display: "swap", preload: false });
const pinyon = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-pinyon", display: "swap", preload: false });
const limelight = Limelight({ subsets: ["latin"], weight: "400", variable: "--font-limelight", display: "swap", preload: false });
const worldFonts = [rozha, yatra, bodoni, fell, italiana, cinzel, pinyon, limelight].map((f) => f.variable).join(" ");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Google Search Console ownership check (HTML tag method)
  verification: { google: "oxIWxR0brkpIZ8foO9Nr7saAu3cey_30H6gXMWD625s" },
  // Pinterest website claim
  other: { "p:domain_verify": "1914fe11ddb9dbc0b0eb49c8c61eae79" },
  title: "Softmond Weddings · Digital Wedding Invitations",
  description: `${themes.length} hand-painted wedding invitation websites for Hindu, Nikah, Punjabi, Christian and South Indian weddings — one link with a grand opening, countdown, events, maps, music and English with हिंदी or ਪੰਜਾਬੀ. ${inr(BUSINESS.priceSite)}, delivered in ${BUSINESS.deliveryDays} days.`,
  // the link preview (WhatsApp, iMessage, Instagram…): the brand's first page — public/site/og.jpg, kept under 300 KB for WhatsApp
  openGraph: {
    title: "Softmond Weddings · Digital Wedding Invitations",
    description: `Your personalised wedding invitation website — one link with events, maps, music and a countdown. ${inr(BUSINESS.priceSite)}, ready in ${BUSINESS.deliveryDays} days.`,
    siteName: "Softmond Weddings",
    type: "website",
    images: [{ url: "/site/og.jpg", width: 1200, height: 630, alt: "Softmond Weddings — digital wedding invitations" }],
  },
  twitter: { card: "summary_large_image", images: ["/site/og.jpg"] },
};

/** Analytics runs only on the built site, never in development */
const GA_ON = !!GA_ID && process.env.NODE_ENV === "production";

export const viewport: Viewport = { themeColor: "#9E1B24", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${script.variable} ${scriptS.variable} ${display.variable} ${deva.variable} ${worldFonts} ${scriptHi.variable} ${guru.variable} ${scriptPa.variable}`}>
      <head>
        {/* restore the visitor's language before first paint (default: English) */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('lang')==='hi')document.documentElement.lang='hi'}catch(e){}if(/[?&]skip\\b/.test(location.search))document.documentElement.dataset.skip=''" }} />
        {/* without scripts the opening could never open, so it steps aside */}
        <noscript>
          <style>{"[data-opening]{display:none}[data-write]{clip-path:none!important}"}</style>
        </noscript>
        {/* Google Analytics, started with the page instead of after the app loads: on a slow phone that was ~9 s in,
            so quick visits (most ad taps) were never counted, and the rest showed 0 s. The tag is async: it never blocks the page.
            Not on a couple's invitation (names in the address) and not inside a frame (the home page's phone, the order form's preview).
            On localhost and the local network events only queue in window.dataLayer (so testing can check them) and nothing is sent. */}
        {GA_ON && (
          <script
            dangerouslySetInnerHTML={{
              __html: `if(self===top&&new RegExp(${JSON.stringify(TRACKED)}).test(location.pathname)){window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}');if(!/^(localhost|127\\.|10\\.|192\\.168\\.|172\\.(1[6-9]|2\\d|3[01])\\.)|\\.local$/.test(location.hostname)){var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA_ID}';document.head.appendChild(s)}}`,
            }}
          />
        )}
      </head>
      <body className="font-serif antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
