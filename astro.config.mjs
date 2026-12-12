import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

const MEDIA_HOSTS = [
  "hugh-anthony.empty-union-f39d.workers.dev",
  "www.hughanthony.co.uk",
  "hughanthony.co.uk",
];

export default defineConfig({
  output: "server",
  adapter: cloudflare(),
  cache: {
    provider: cacheCloudflare(),
  },
  image: {
    layout: "constrained",
    responsiveStyles: true,
    breakpoints: [360, 480, 640, 750, 828, 1080, 1280, 1440, 1600, 1920],
    remotePatterns: MEDIA_HOSTS.map((hostname) => ({
      protocol: "https",
      hostname,
      pathname: "/_emdash/api/media/file/**",
    })),
  },
  integrations: [
    react(),
    emdash({
      database: d1({
        binding: "DB",
        session: "auto",
        coalesce: true,
      }),
      storage: r2({
        binding: "MEDIA",
      }),
    }),
  ],
  devToolbar: { enabled: false },
});
