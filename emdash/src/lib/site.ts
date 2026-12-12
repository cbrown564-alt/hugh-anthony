/** Facts about the company and the site that more than one page needs. */

export const SITE = {
	name: "Hugh Anthony",
	legalName: "Hugh Anthony Interiors Limited",
	companyNumber: "03979960",
	strapline: "Interiors & Exteriors, Est. 2000",
	phone: "020 8855 4555",
	phoneHref: "tel:02088554555",
	email: "info@hughanthony.co.uk",
	hours: "Mon–Fri 8.30–5.30",
	capabilityStatement: "/Hugh-Anthony-Capability-Statement.pdf",
} as const;

export const NAV = [
	{ label: "Home", url: "/" },
	{ label: "Services", url: "/services" },
	{ label: "Portfolio", url: "/portfolio" },
	{ label: "Gallery", url: "/gallery" },
	{ label: "About", url: "/about-us" },
	{ label: "Contact", url: "/contact-us" },
] as const;

/** The six trade pages, keyed by the name editors choose on a project. */
export const SERVICE_PAGES: Record<string, { url: string; label: string }> = {
	"Painting & decorating": { url: "/services/painting-decorating", label: "Painting & decorating" },
	"Carpentry & joinery": { url: "/services/carpentry-joinery", label: "Carpentry & joinery" },
	"Window refurbishment": { url: "/services/windows", label: "Window refurbishment" },
	"Timber repairs": { url: "/services/timber-repairs", label: "Timber repairs" },
	"Heritage conservation": { url: "/services/heritage-conservation", label: "Heritage conservation" },
	"Specialist finishes": { url: "/services/specialist-finishes", label: "Specialist finishes" },
};

/** Portfolio filter buttons: the name editors tick on a project, and the short key the filter uses. */
export const TRADE_FILTERS = [
	{ key: "decorating", label: "Painting & Decorating" },
	{ key: "windows", label: "Windows & Timber" },
	{ key: "heritage", label: "Heritage" },
	{ key: "finishes", label: "Specialist Finishes" },
] as const;

/**
 * Launch switch. The address the finished site will live at, and whether it has launched.
 * Canonical links, share tags and the sitemap use SITE_URL wherever the build is running.
 * Until LAUNCHED is true every page asks search engines not to index it, so staging can
 * never compete with the live site. Set it to true in the same change that moves the domain.
 */
export const SITE_URL = "https://www.hughanthony.co.uk";
export const LAUNCHED = false;

/** The one address search engines should use for a page: no trailing slash, as on the current site. */
export const canonicalFor = (pathname: string) => {
	const path = pathname.replace(/\/+$/, "");
	return path ? `${SITE_URL}${path}` : `${SITE_URL}/`;
};

/** Site paths (/og-image.jpg, /_emdash/api/media/…) become full addresses for share tags. */
export const absoluteUrl = (value: string) => (/^https?:\/\//.test(value) ? value : `${SITE_URL}${value.startsWith("/") ? "" : "/"}${value}`);

export const DEFAULT_SHARE_IMAGE = {
	url: "/og-image.jpg",
	alt: "Hugh Anthony Interiors: specialist painting, restoration and craftsmanship across London and the South East.",
};

/** The pages that are files in this project (projects come from the CMS). Used by the sitemap. */
export const STATIC_PAGES = [
	"/",
	"/services",
	...Object.values(SERVICE_PAGES).map((page) => page.url),
	"/portfolio",
	"/gallery",
	"/about-us",
	"/contact-us",
	"/privacy",
];

/** Company details for search engines (schema.org). Only facts already published on the site. */
export const ORGANISATION_JSON_LD = {
	"@context": "https://schema.org",
	"@type": "HomeAndConstructionBusiness",
	"@id": `${SITE_URL}/#organisation`,
	name: "Hugh Anthony",
	legalName: SITE.legalName,
	url: `${SITE_URL}/`,
	telephone: "+44 20 8855 4555",
	email: SITE.email,
	foundingDate: "2000",
	image: `${SITE_URL}/og-image.jpg`,
	address: {
		"@type": "PostalAddress",
		streetAddress: "Suite 32, Press House, Crest View Drive",
		addressLocality: "Petts Wood, Orpington",
		addressRegion: "Kent",
		postalCode: "BR5 1FE",
		addressCountry: "GB",
	},
	areaServed: ["London", "South East England"],
	openingHoursSpecification: {
		"@type": "OpeningHoursSpecification",
		dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
		opens: "08:30",
		closes: "17:30",
	},
};

/**
 * Google Analytics 4 measurement ID (it looks like "G-XXXXXXXXXX"). Empty means visitor
 * statistics are off: no banner, nothing loaded from Google. Set it here, or as
 * PUBLIC_GA_MEASUREMENT_ID when building. Even with an ID, each visitor must choose "Allow"
 * first (see public/analytics.js).
 */
export const GA_MEASUREMENT_ID: string = import.meta.env.PUBLIC_GA_MEASUREMENT_ID ?? "";
