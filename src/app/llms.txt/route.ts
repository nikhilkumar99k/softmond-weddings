import { ceremonies } from "@/data/ceremonies";
import { FACTS, SUMMARY, siteLinks } from "@/data/facts";
import { BUSINESS, SITE_URL } from "@/lib/site";
import { themes } from "@/lib/themes";

/**
 * /llms.txt — the site in plain Markdown for AI assistants (the llms.txt convention: llmstxt.org).
 * Built from the same data as the pages, so it never goes out of date.
 */
export const dynamic = "force-static";

export function GET() {
  const body = [
    `# ${BUSINESS.name}`,
    "",
    `> ${SUMMARY}`,
    "",
    "## Key facts",
    ...FACTS.map((f) => `- **${f.label}:** ${f.value}`),
    "",
    "## Main pages",
    `- [Home — all designs, pricing and FAQ](${siteLinks.home})`,
    `- [Order an invitation](${siteLinks.order})`,
    `- [Guide: digital wedding invitations, how they work and what to include](${siteLinks.guide})`,
    "",
    "## Invitations by kind of wedding",
    ...ceremonies.map((c) => `- [${c.h1}](${SITE_URL}/designs/${c.slug}/): ${c.description}`),
    "",
    "## Designs (live demos)",
    ...themes.map((t) => `- [${t.name}](${SITE_URL}/demo/${t.id}/) (${t.tags.join(", ")}): ${t.tagline}`),
    "",
    "## Optional",
    `- [Refund, privacy & terms](${SITE_URL}/policies/)`,
    `- [Instagram](${BUSINESS.instagram})`,
    `- [Pinterest](${BUSINESS.pinterest})`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
