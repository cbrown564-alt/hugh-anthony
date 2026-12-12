/**
 * Receives the contact form. Answers "ok" only once the enquiry is saved in the CMS.
 * The page's script posts JSON and shows the result in place; without JavaScript the form
 * posts normally and the visitor is sent back to the contact page with the result.
 */
import type { APIRoute } from "astro";
import { checkLimits, isBot, readEnquiry, saveEnquiry, validate } from "../../lib/enquiries";
import { SITE } from "../../lib/site";

export const prerender = false;

const FALLBACK = `Please call ${SITE.phone} or email ${SITE.email} instead.`;
const MESSAGES = {
	saved: "Thank you. Your enquiry has reached our office and we will reply by email or telephone.",
	invalid: "Some details need another look before we can send this.",
	limited: `We have had several enquiries from this connection in the last hour. ${FALLBACK}`,
	busy: `The form is very busy at the moment. ${FALLBACK}`,
	failed: `Sorry, we could not send your enquiry just now. Nothing was lost on this page. ${FALLBACK}`,
};

export const POST: APIRoute = async ({ request, url, redirect }) => {
	const wantsJson = (request.headers.get("content-type") ?? "").includes("application/json");
	const reply = (status: number, body: Record<string, unknown>, result: string) =>
		wantsJson
			? new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } })
			: redirect(`/contact-us?enquiry=${result}#enquiry`, 303);

	if (request.headers.get("origin") !== url.origin) return reply(403, { ok: false, message: MESSAGES.failed }, "failed");
	if (Number(request.headers.get("content-length")) > 20_000) return reply(413, { ok: false, message: MESSAGES.failed }, "failed");

	let input: Record<string, unknown>;
	try {
		input = wantsJson ? await request.json() : Object.fromEntries(await request.formData());
		if (!input || typeof input !== "object") throw new Error("not an object");
	} catch {
		return reply(400, { ok: false, message: MESSAGES.failed }, "failed");
	}

	// A bot is told it worked, and nothing is kept.
	if (isBot(input)) return reply(200, { ok: true, message: MESSAGES.saved }, "sent");

	const enquiry = readEnquiry(input);
	const errors = validate(enquiry);
	if (Object.keys(errors).length) return reply(400, { ok: false, message: MESSAGES.invalid, errors }, "invalid");

	const limit = await checkLimits(request);
	if (!limit.ok) return reply(429, { ok: false, message: MESSAGES[limit.reason] }, limit.reason);

	const saved = await saveEnquiry(enquiry, url.origin, limit.today);
	if (!saved) return reply(500, { ok: false, message: MESSAGES.failed }, "failed");
	return reply(200, { ok: true, message: MESSAGES.saved }, "sent");
};
