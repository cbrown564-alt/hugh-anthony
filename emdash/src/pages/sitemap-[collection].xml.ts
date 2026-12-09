/**
 * EmDash would serve a sitemap per collection here (/sitemap-projects.xml and so on). Those list
 * addresses this site doesn't have, so this route answers "not found" and /sitemap.xml is the
 * only sitemap.
 */
import type { APIRoute } from "astro";

export const prerender = false;

export const GET: APIRoute = () => new Response("Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
