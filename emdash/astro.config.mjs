import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

// Every host this build is served from: staging, then the live domain.
const MEDIA_HOSTS = [
	"hugh-anthony-web.empty-union-f39d.workers.dev",
	"www.hughanthony.co.uk",
	"hughanthony.co.uk",
];

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
		// Photographs are resized only for addresses listed here. EmDash adds the site's own address
		// in dev, but not in a production build unless it is told the address, so each host the site
		// is served from is named. Limited to the media route; never list a host without the path.
		remotePatterns: MEDIA_HOSTS.map((hostname) => ({
			protocol: "https",
			hostname,
			pathname: "/_emdash/api/media/file/**",
		})),
	},
	// Addresses from the first staging build, kept so shared links still land.
	redirects: {
		"/stornoway-house": "/portfolio/stornoway-house",
		"/cocoa-rooms": "/portfolio/cocoa-rooms",
		"/theatre-royal-haymarket": "/portfolio/theatre-royal-haymarket",
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			// The admin sidebar shows only what this site uses. The pages still open by address.
			admin: { hiddenNavItems: ["calendar", "comments", "widgets", "sections", "bylines", "import"] },
		}),
	],
	devToolbar: { enabled: false },
});
