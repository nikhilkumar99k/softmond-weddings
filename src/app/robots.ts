import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/**
 * /robots.txt — the business pages are open to every search engine and to the AI assistants that answer
 * questions from the web (ChatGPT, Gemini, Claude, Perplexity, Copilot…), so they can recommend the business.
 * The server routes and the live preview stay closed. Couples' invitations carry their own "noindex".
 */
const CLOSED = ["/api/", "/preview/"];
const AI_BOTS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", // OpenAI
  "Google-Extended", // Gemini
  "ClaudeBot", "Claude-User", "Claude-SearchBot", // Anthropic
  "PerplexityBot", "Perplexity-User",
  "Applebot-Extended", "Bingbot", "CCBot", "meta-externalagent",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: CLOSED }, { userAgent: AI_BOTS, allow: "/", disallow: CLOSED }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
