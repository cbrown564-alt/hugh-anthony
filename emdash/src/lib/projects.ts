/** Reading projects from the CMS, and the small rules the pages share about them. */

import { getEmDashCollection } from "emdash";
import { TRADE_FILTERS } from "./site";

export async function getProjects() {
	const result = await getEmDashCollection("projects", { orderBy: { sort_order: "asc" }, limit: 200 });
	return { projects: result.entries, cacheHint: result.cacheHint };
}

export type ProjectEntry = Awaited<ReturnType<typeof getProjects>>["projects"][number];

/** "Victoria, SW1" gives "SW1": shown in place of a photograph in the track record. */
export function postcodeDistrict(area?: string | null) {
	const last = (area ?? "").split(",").pop()?.trim() ?? "";
	return /^[A-Z]{1,2}\d{1,2}[A-Z]?$/.test(last) ? last : "";
}

/** The filter keys ("windows decorating") for the trades ticked on a project. */
export function tradeKeys(trades?: string[] | null) {
	return (trades ?? [])
		.map((label) => TRADE_FILTERS.find((t) => t.label === label)?.key)
		.filter(Boolean)
		.join(" ");
}

/** A safe id for jump links, from a heading: "Timber finishes" gives "timber-finishes". */
export function anchor(value: string) {
	return value
		.toLowerCase()
		.normalize("NFKD")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
}

/** The two lines under a project's name on a card: who it was for, and what was done. */
export function cardSpec(data: ProjectEntry["data"]) {
	const who = data.main_contractor
		? { label: "Main contractor", value: data.main_contractor }
		: data.end_client
			? { label: "Client", value: data.end_client }
			: data.area || data.location
				? { label: "Location", value: data.area || String(data.location).split("\n")[0] }
				: null;
	return [who, data.card_scope ? { label: "Scope", value: data.card_scope } : null].filter(
		(row): row is { label: string; value: string } => row !== null,
	);
}
