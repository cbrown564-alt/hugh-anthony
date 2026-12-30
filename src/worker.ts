import handler, { createScheduledHandler, PluginBridge } from "@emdash-cms/cloudflare/worker";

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
