import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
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
