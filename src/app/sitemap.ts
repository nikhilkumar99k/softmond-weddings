import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { themes } from "@/lib/themes";
import { ceremonies } from "@/data/ceremonies";

/** /sitemap.xml — the home page, the order form, the ceremony pages, the policies and every design's live demo. Couples' own invitations stay private. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/order/`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/guide/digital-wedding-invitation/`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    ...ceremonies.map((c) => ({ url: `${SITE_URL}/designs/${c.slug}/`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.9 })),
    ...themes.map((t, i) => ({ url: `${SITE_URL}/demo/${t.id}/`, lastModified: now, changeFrequency: "monthly" as const, priority: i < 4 ? 0.8 : 0.6 })),
    { url: `${SITE_URL}/policies/`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
