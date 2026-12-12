import { getEmDashCollection } from "emdash";

/**
 * Published testimonials, in the order the editor set. The homepage ribbon and the quote on the
 * About page show these, and show nothing at all while there are none: only real, approved
 * quotes belong on the site.
 */
export async function getTestimonials() {
	const { entries, cacheHint } = await getEmDashCollection("testimonials", { orderBy: { sort_order: "asc" }, limit: 12 });
	return { testimonials: entries.filter((entry) => entry.data.quote?.trim()), cacheHint };
}
