import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";

export { PluginBridge };

const LEGACY_REDIRECTS: Record<string, string> = {
  // Legacy Wix URLs from Entry Page Traffic exports (Dec 2025 – Dec 2026)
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
};

export default {
  ...handler,
  async fetch(request, env, ctx) {
    if (request.method === "GET" || request.method === "HEAD") {
      const url = new URL(request.url);
      const target = LEGACY_REDIRECTS[url.pathname.toLowerCase()];
      if (target && target !== url.pathname) {
        const destination = new URL(`${target}${url.search}`, url.origin);
        return Response.redirect(destination.href, 301);
      }
    }
    return handler.fetch(request, env, ctx);
  },
  scheduled: createScheduledHandler(),
} satisfies ExportedHandler;
