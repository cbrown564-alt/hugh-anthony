import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";
import { APEX_PRODUCTION_HOST, CANONICAL_ORIGIN, isProductionHost } from "./lib/seo";

export { PluginBridge };

const LEGACY_REDIRECTS: Record<string, string> = {
  // Legacy Wix URLs from Entry Page Traffic exports (Dec 2025 – Dec 2026)
  "/fullscreen-page": "/gallery/",
  "/fullscreen-page/": "/gallery/",
  "/privacy": "/privacy/",
  "/homepage": "/",
  "/homepage/": "/",
  "/about-us/careers": "/about-us/",
  "/about-us/careers/": "/about-us/",

  // Canonical trailing-slash normalisation for Wix entry pages & News
  "/about-us": "/about-us/",
  "/contact-us": "/contact-us/",
  "/portfolio": "/portfolio/",
  "/gallery": "/gallery/",
  "/services": "/services/",
  "/news": "/news/",

  // Legacy root case-study URLs
  "/stornoway-house": "/portfolio/stornoway-house/",
  "/stornoway-house/": "/portfolio/stornoway-house/",
  "/stornoway-house.html": "/portfolio/stornoway-house/",
  "/cocoa-rooms": "/portfolio/cocoa-rooms/",
  "/cocoa-rooms/": "/portfolio/cocoa-rooms/",
  "/cocoa-rooms.html": "/portfolio/cocoa-rooms/",
  "/theatre-royal-haymarket": "/portfolio/theatre-royal-haymarket/",
  "/theatre-royal-haymarket/": "/portfolio/theatre-royal-haymarket/",
  "/theatre-royal-haymarket.html": "/portfolio/theatre-royal-haymarket/",

  // Legacy re-encoded .webp paths -> untouched original JPEG/PNG assets (keeps already-seeded D1 rows working)
  "/img/haymarket/haymarket-illuminated.webp": "/img/haymarket/haymarket-illuminated.jpg",
  "/img/haymarket/haymarket-elevation.webp": "/img/haymarket/haymarket-elevation.jpg",
  "/img/haymarket/capital-gilding-team.webp": "/img/haymarket/capital-gilding-team.jpg",
  "/img/haymarket/front-before.webp": "/img/haymarket/front-before.jpg",
  "/img/haymarket/front-after.webp": "/img/haymarket/front-after.jpg",
  "/img/haymarket/suffolk-street-elevation.webp": "/img/haymarket/suffolk-street-elevation.jpg",
  "/img/haymarket/window-before.webp": "/img/haymarket/window-before.jpg",
  "/img/haymarket/window-after.webp": "/img/haymarket/window-after.jpg",
  "/img/news/gilding-lesson.webp": "/img/news/gilding-lesson.jpg",
  "/img/cocoa-rooms/tile-damage.webp": "/img/cocoa-rooms/tile-damage.png",
  "/img/cocoa-rooms/tile-reinstatement.webp": "/img/cocoa-rooms/tile-reinstatement.png",
};

const DETAIL_NO_SLASH_RE = /^\/(services|portfolio)\/[a-z0-9-]+$/i;

function resolveCanonicalPath(pathname: string): string | null {
  const mapped = LEGACY_REDIRECTS[pathname.toLowerCase()];
  if (mapped && mapped !== pathname) return mapped;
  if (DETAIL_NO_SLASH_RE.test(pathname)) return `${pathname}/`;
  return null;
}

function withSecurityHeaders(response: Response, hostname: string): Response {
  if (response.status === 101) return response;
  const headers = new Headers(response.headers);
  if (!headers.has("X-Content-Type-Options")) {
    headers.set("X-Content-Type-Options", "nosniff");
  }
  if (!headers.has("Referrer-Policy")) {
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  }
  if (!headers.has("Permissions-Policy")) {
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");
  }
  if (!headers.has("X-Frame-Options")) {
    headers.set("X-Frame-Options", "SAMEORIGIN");
  }
  if (!isProductionHost(hostname) && !headers.has("X-Robots-Tag")) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  ...handler,
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    const isAdminOrApi = url.pathname.startsWith("/_emdash/") || url.pathname.startsWith("/api/");

    if ((request.method === "GET" || request.method === "HEAD") && !isAdminOrApi) {
      const targetPath = resolveCanonicalPath(url.pathname);
      const needsWww = host === APEX_PRODUCTION_HOST;
      if (targetPath || needsWww) {
        const targetOrigin = needsWww ? CANONICAL_ORIGIN : url.origin;
        const destination = new URL(`${targetPath ?? url.pathname}${url.search}`, targetOrigin);
        return withSecurityHeaders(Response.redirect(destination.href, 301), host);
      }
    }

    const response = await handler.fetch(request, env, ctx);
    return withSecurityHeaders(response, host);
  },
  scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
