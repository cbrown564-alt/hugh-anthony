/**
 * Load the starting content (seed/seed.json) into a fresh local site.
 *
 * EmDash applies the content model on first boot, but the projects and their photographs go in
 * through the setup step, a few photographs per request. This does that step for the local dev
 * server; on the deployed site the setup wizard at /_emdash/admin does the same thing.
 *
 *   npm run dev                       (in another terminal)
 *   node scripts/setup-local.mjs [http://localhost:4321]
 */
const base = (process.argv[2] ?? "http://localhost:4321").replace(/\/$/, "");
const body = JSON.stringify({ title: "Hugh Anthony", tagline: "Decoration, Restoration & Craftsmanship", includeContent: true });

for (let attempt = 1; attempt <= 60; attempt++) {
	const response = await fetch(`${base}/_emdash/api/setup`, {
		method: "POST",
		headers: { "Content-Type": "application/json", Origin: base },
		body,
	});
	const json = await response.json();
	if (response.status === 409) {
		console.log("Setup has already been completed: nothing to do.");
		break;
	}
	if (!response.ok) throw new Error(`Setup failed (${response.status}): ${JSON.stringify(json)}`);
	const data = json.data ?? json;
	if (data.seedComplete) {
		const media = data.result?.media;
		console.log(`Content loaded.${media ? ` Photographs: ${media.created} stored, ${media.skipped} reused or skipped.` : ""}`);
		console.log(
			/\/\/(localhost|127\.0\.0\.1)[:/]/.test(`${base}/`)
				? `Sign in locally at ${base}/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`
				: `Now create the first admin account at ${base}/_emdash/admin`,
		);
		break;
	}
	console.log(`Loading content: ${data.seedProgress?.done ?? "?"} of ${data.seedProgress?.total ?? "?"} projects`);
}
