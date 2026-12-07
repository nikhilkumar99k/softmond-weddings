/** Business details for Softmond Weddings — change them here only. */
export const BUSINESS = {
  name: "Softmond Weddings",
  email: "we.softmond@gmail.com",
  /** WhatsApp number with country code, digits only */
  whatsapp: "918076159594",
  whatsappLabel: "+91 80761 59594",
  upi: "softmond@upi",
  upiName: "Softmond",
  /**
   * true only for a business (merchant) UPI ID. UPI apps block "open with the amount filled in" links to
   * personal UPI IDs, so until then phones pay by QR (download → scan from gallery), which always works.
   */
  upiMerchant: false,
  priceSite: 1500,
  priceVideo: 500,
  deliveryDays: 7,
};

/**
 * Where the order form sends orders: the Google Apps Script web-app URL (see apps-script/README.md).
 * Leave empty and orders go by WhatsApp: the customer gets the order PDF and sends it with the screenshot.
 */
export const ORDER_ENDPOINT = process.env.NEXT_PUBLIC_ORDER_ENDPOINT ?? "";

/** Public address of the site */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://wedding-invitation.softmond.com";

export function whatsappOrderUrl(message: string) {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;
