import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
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
	cache: {
		provider: cacheCloudflare(),
	},
	routeRules: {
		"/services": { maxAge: 86400, swr: 604800 },
		"/services/[...slug]": { maxAge: 86400, swr: 604800 },
		"/gallery": { maxAge: 86400, swr: 604800 },
		"/privacy": { maxAge: 86400, swr: 604800 },
	},
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Marcellus",
			cssVariable: "--font-marcellus",
			weights: [400],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["Georgia", "serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Hanken Grotesk",
			cssVariable: "--font-hanken-grotesk",
			weights: ["400 600"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["Helvetica Neue", "Arial", "sans-serif"],
		},
	],
	image: {
		layout: "constrained",
		responsiveStyles: true,
		breakpoints: [360, 480, 640, 750, 828, 1080, 1280, 1440, 1920],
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
