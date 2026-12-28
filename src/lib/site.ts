/** Business details for Softmond Weddings — change them here only. */
export const BUSINESS = {
  name: "Softmond Weddings",
  email: "we.softmond@gmail.com",
  /** WhatsApp number with country code, digits only */
  whatsapp: "918076159594",
  whatsappLabel: "+91 80761 59594",
  instagram: "https://www.instagram.com/softmondweddings/",
  instagramHandle: "@softmondweddings",
  pinterest: "https://www.pinterest.com/softmondweddings/",
  /** Softmond (the studio behind Softmond Weddings) — as linked from softmond.com */
  linkedin: "https://www.linkedin.com/company/we-softmond/",
  facebook: "https://www.facebook.com/people/softmond/61589266889065/",
  upi: "softmond@upi",
  upiName: "Softmond",
  /**
   * true only for a business (merchant) UPI ID. UPI apps block "open with the amount filled in" links to
   * personal UPI IDs, so until then phones pay by QR (download → scan from gallery), which always works.
   */
  upiMerchant: false,
  priceSite: 449,
  priceVideo: 500,
  /** the earlier website price, shown crossed out next to the price (0 = don't show) */
  priceWas: 1500,
  deliveryDays: 7,
};

/**
 * Where the order form sends orders. By default this site's own server route (src/app/api/order),
 * which emails the order from the business Gmail once GMAIL_APP_PASSWORD is set in Vercel.
 * Until then — or if email ever fails — orders go by WhatsApp with the downloaded order PDF.
 * (NEXT_PUBLIC_ORDER_ENDPOINT can point at the Google Apps Script instead: apps-script/README.md.)
 */
export const ORDER_ENDPOINT = process.env.NEXT_PUBLIC_ORDER_ENDPOINT || "/api/order/";

/**
 * Google Analytics 4 "Measurement ID" (G-XXXXXXXXXX), from analytics.google.com → Admin → Data streams.
 * It is public (every visitor's browser sees it), so it can live here. Empty = analytics off.
 */
export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? "G-2C0QB4DDSY";

/** Public address of the site */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wedding-invitation.softmond.com";

/** The product the home hero shows and its "Create my invitation" button orders: the signature Royal Palace, in ivory */
export const HERO_DESIGN = { theme: "royal-palace", color: "classic" } as const;
/** Where the general "Order" buttons go (header, menu, footer, pricing, sticky bar, design strip): the order form with the hero design chosen — it can be changed in step 1 */
export const HERO_ORDER = `/order/?theme=${HERO_DESIGN.theme}&color=${HERO_DESIGN.color}`;

export function whatsappOrderUrl(message: string) {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** the website's discount against the earlier price, in whole percent and never rounded up (0 = none) */
export const OFF = BUSINESS.priceWas > BUSINESS.priceSite ? Math.floor((1 - BUSINESS.priceSite / BUSINESS.priceWas) * 100) : 0;

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
