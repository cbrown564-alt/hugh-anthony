import type { APIRoute } from "astro";
import { CANONICAL_ORIGIN, isProductionHost } from "../lib/seo";

export const GET: APIRoute = ({ url }) => {
  const live = isProductionHost(url.hostname);
  const body = live
    ? [
        "User-agent: *",
        "Allow: /",
        "Disallow: /_emdash/",
        "Disallow: /api/",
        "",
        `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
        "",
      ].join("\n")
    : ["User-agent: *", "Disallow: /", ""].join("\n");

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      Vary: "Host",
    },
  });
};
