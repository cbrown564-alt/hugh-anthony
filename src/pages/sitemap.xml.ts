import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";
import { CANONICAL_ORIGIN } from "../lib/seo";

interface SitemapEntry {
  path: string;
  priority: string;
  changefreq: "weekly" | "monthly";
  lastmod?: string;
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIsoDate(value: unknown): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  return undefined;
}

export const GET: APIRoute = async () => {
  const [servicesRes, projectsRes, newsRes] = await Promise.all([
    getEmDashCollection("services", { limit: 24 }),
    getEmDashCollection("projects", { limit: 60 }),
    getEmDashCollection("news", { limit: 20 }),
  ]);

  const latestNewsDate = newsRes.entries
    .map((n: any) => toIsoDate(n.data?.date_iso || n.data?.updatedAt))
    .filter(Boolean)
    .sort()
    .pop();

  const urls: SitemapEntry[] = [
    { path: "/", priority: "1.0", changefreq: "weekly" },
    { path: "/services/", priority: "0.9", changefreq: "monthly" },
    { path: "/portfolio/", priority: "0.9", changefreq: "weekly" },
    { path: "/gallery/", priority: "0.8", changefreq: "monthly" },
    {
      path: "/news/",
      priority: "0.8",
      changefreq: "weekly",
      lastmod: latestNewsDate,
    },
    { path: "/about-us/", priority: "0.8", changefreq: "monthly" },
    { path: "/privacy/", priority: "0.3", changefreq: "monthly" },
    { path: "/contact-us/", priority: "0.9", changefreq: "monthly" },
  ];

  const seen = new Set(urls.map((u) => u.path));

  for (const srv of servicesRes.entries) {
    const path = `/services/${srv.id}/`;
    if (!seen.has(path)) {
      seen.add(path);
      urls.push({
        path,
        priority: "0.8",
        changefreq: "monthly",
        lastmod: toIsoDate((srv.data as any)?.updatedAt),
      });
    }
  }

  for (const proj of projectsRes.entries) {
    if (!proj.data?.has_case_study) continue;
    const path = `/portfolio/${proj.id}/`;
    if (!seen.has(path)) {
      seen.add(path);
      urls.push({
        path,
        priority: "0.8",
        changefreq: "monthly",
        lastmod: toIsoDate((proj.data as any)?.updatedAt),
      });
    }
  }

  const xmlItems = urls
    .map((item) => {
      const loc = escapeXml(`${CANONICAL_ORIGIN}${item.path}`);
      const lastmodTag = item.lastmod
        ? `\n    <lastmod>${escapeXml(item.lastmod)}</lastmod>`
        : "";
      return [
        "  <url>",
        `    <loc>${loc}</loc>${lastmodTag}`,
        `    <changefreq>${item.changefreq}</changefreq>`,
        `    <priority>${item.priority}</priority>`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    xmlItems,
    "</urlset>",
    "",
  ].join("\n");

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
