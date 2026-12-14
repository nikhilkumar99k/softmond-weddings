import type { Metadata, Viewport } from "next";
import { Amita, Baloo_Paaji_2, EB_Garamond, Jost, Noto_Serif_Gurmukhi, Parisienne, Tiro_Devanagari_Hindi } from "next/font/google";
import localFont from "next/font/local";
import { BUSINESS, inr, SITE_URL } from "@/lib/site";
import Analytics from "@/components/Analytics";
import "./globals.css";

const serif = EB_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
// Curvy, light calligraphy for names & headings
const script = Parisienne({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
// Parisienne's capital S reads like a loop, so only the letter "S" comes from Great Vibes (clear, still calligraphic)
const scriptS = localFont({
  src: "./fonts/GreatVibes-latin.woff2",
  variable: "--font-script-s",
  display: "swap",
  adjustFontFallback: false, // no fallback face: it would cover every letter and hide Parisienne
  declarations: [{ prop: "unicode-range", value: "U+0053" }],
});
// Clean modern sans for small labels & buttons
// variable font (covers 300–500): Google serves plain .woff2 files for it, which the build needs
const display = Jost({ subsets: ["latin"], variable: "--font-display", display: "swap" });
// Calligraphic Devanagari to match Parisienne in Hindi mode
const scriptHi = Amita({ subsets: ["devanagari", "latin"], weight: ["400", "700"], variable: "--font-script-hi", display: "swap" });
// Gurmukhi for Punjabi invitations: a book serif for text, a rounded display face for names & headings
const guru = Noto_Serif_Gurmukhi({ subsets: ["gurmukhi"], weight: ["400", "500"], variable: "--font-guru", display: "swap" });
const scriptPa = Baloo_Paaji_2({ subsets: ["gurmukhi"], weight: ["500"], variable: "--font-script-pa", display: "swap" });
const deva = Tiro_Devanagari_Hindi({ subsets: ["devanagari", "latin"], weight: "400", variable: "--font-deva", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Google Search Console ownership check (HTML tag method)
  verification: { google: "oxIWxR0brkpIZ8foO9Nr7saAu3cey_30H6gXMWD625s" },
  // Pinterest website claim
  other: { "p:domain_verify": "1914fe11ddb9dbc0b0eb49c8c61eae79" },
  title: "Softmond Weddings · Digital Wedding Invitations",
  description: `22 hand-painted wedding invitation websites for Hindu, Nikah, Punjabi, Christian and South Indian weddings — one link with a grand opening, countdown, events, maps, music and English with हिंदी or ਪੰਜਾਬੀ. ${inr(BUSINESS.priceSite)}, delivered in ${BUSINESS.deliveryDays} days.`,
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

export const viewport: Viewport = { themeColor: "#9E1B24", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${script.variable} ${scriptS.variable} ${display.variable} ${deva.variable} ${scriptHi.variable} ${guru.variable} ${scriptPa.variable}`}>
      <head>
        {/* restore the visitor's language before first paint (default: English) */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(localStorage.getItem('lang')==='hi')document.documentElement.lang='hi'}catch(e){}" }} />
      </head>
      <body className="font-serif antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
