import { EB_Garamond, Parisienne } from "next/font/google";
import localFont from "next/font/local";

/**
 * The invitation's main faces (text and names), asked for early by the pages that show an invitation. They are the same files
 * the root layout names; Hindi, Punjabi, the italics and the other faces come when a page shows text in them.
 * Next.js needs the options written out here, the same as in app/layout.tsx.
 */
const serif = EB_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: "normal", variable: "--font-serif", display: "swap" });
const script = Parisienne({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });
const scriptS = localFont({ src: "../app/fonts/GreatVibes-S.woff2", variable: "--font-script-s", display: "swap", adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0053" }] });

export const inviteFonts = [serif, script, scriptS].map((f) => f.variable).join(" ");
