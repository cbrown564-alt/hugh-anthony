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
