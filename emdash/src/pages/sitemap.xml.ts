/**
 * The sitemap: every page a visitor can reach, at the address the finished site will use.
 *
 * This replaces EmDash's own sitemap, which lists every project at /portfolio/<slug>. Only
 * full case studies have a page of their own; the others are rows on /portfolio.
 */
import type { APIRoute } from "astro";
import { getProjects } from "../lib/projects";
import { canonicalFor, STATIC_PAGES } from "../lib/site";

export const prerender = false;

const escapeXml = (value: string) =>
	value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export const GET: APIRoute = async () => {
	const { projects } = await getProjects();
	const caseStudies = projects.filter((project) => project.data.case_study);
	const newest = caseStudies
		.map((project) => project.data.updatedAt)
		.filter((date): date is Date => date instanceof Date)
		.sort((a, b) => b.getTime() - a.getTime())[0];

	const urls: Array<{ loc: string; lastmod?: Date }> = [
		...STATIC_PAGES.map((path) => ({ loc: canonicalFor(path), lastmod: path === "/portfolio" ? newest : undefined })),
		...caseStudies.map((project) => ({
			loc: canonicalFor(`/portfolio/${project.id}`),
			lastmod: project.data.updatedAt instanceof Date ? project.data.updatedAt : undefined,
		})),
	];

	const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
	for (const url of urls) {
		lines.push("  <url>", `    <loc>${escapeXml(url.loc)}</loc>`);
		if (url.lastmod) lines.push(`    <lastmod>${url.lastmod.toISOString()}</lastmod>`);
		lines.push("  </url>");
	}
	lines.push("</urlset>");

	return new Response(lines.join("\n"), {
		headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
	});
};
