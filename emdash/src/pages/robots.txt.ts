/**
 * robots.txt. Before launch it names no sitemap, and every page carries "noindex" (the pages
 * must stay crawlable for search engines to see that). After launch it points to the sitemap.
 */
import type { APIRoute } from "astro";
import { LAUNCHED, SITE_URL } from "../lib/site";

export const prerender = false;

export const GET: APIRoute = () => {
	const lines = ["User-agent: *", "Allow: /", "", "# The admin and its API are not for search engines", "Disallow: /_emdash/", "Disallow: /api/"];
	if (LAUNCHED) lines.push("", `Sitemap: ${SITE_URL}/sitemap.xml`);
	return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
};
