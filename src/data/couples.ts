import type { Wedding } from "@/lib/types";
import { makeWedding } from "./make";

/**
 * Paying couples — one entry per order, served at /<slug> (e.g. /aarav-weds-isha).
 * Add an order: copy the example, fill it from the order email, add public/og/<slug>.jpg, then deploy.
 */
export const couples: Wedding[] = [
  // EXAMPLE (made-up couple) — shows how an order becomes a page. Remove when the first real order is added.
  makeWedding({
    slug: "aarav-weds-isha",
    theme: "royal-palace",
    first: "groom",
    groom: { name: "Aarav", nameHi: "आरव", parents: "Smt. Nisha & Shri Pankaj Verma", parentsHi: "श्रीमती निशा एवं श्री पंकज वर्मा", address: "Sector 21, Noida (U.P.)", addressHi: "सेक्टर 21, नोएडा (उ.प्र.)", city: "Noida" },
    bride: { name: "Isha", nameHi: "ईशा", parents: "Smt. Preeti & Shri Manoj Bansal", parentsHi: "श्रीमती प्रीति एवं श्री मनोज बंसल", address: "Model Town, Delhi", addressHi: "मॉडल टाउन, दिल्ली", city: "Delhi" },
    city: "Delhi",
    cityHi: "दिल्ली",
    hosts: { names: "Smt. Preeti & Shri Manoj Bansal", namesHi: "श्रीमती प्रीति एवं श्री मनोज बंसल", phone: "9811122233" },
    contacts: [{ name: "Shri Manoj Bansal", nameHi: "श्री मनोज बंसल", phone: "9811122233" }],
    venues: [
      {
        id: "hall",
        name: "Silver Oak Banquets",
        nameHi: "सिल्वर ओक बैंक्वेट्स",
        short: "Silver Oak",
        shortHi: "सिल्वर ओक",
        address: "Silver Oak Banquets, Delhi",
        addressHi: "सिल्वर ओक बैंक्वेट्स, दिल्ली",
        mapsQuery: "Delhi",
        art: "modern_wedding_venue_glass_pavilion_terrace",
      },
    ],
    events: [
      { kind: "ring-sangeet", date: "2027-12-10", start: "18:00", venue: "hall" },
      { kind: "wedding", date: "2027-12-11", start: "19:30", venue: "hall" },
    ],
  }),
];
