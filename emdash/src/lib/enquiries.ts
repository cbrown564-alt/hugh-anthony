/**
 * Enquiries from the contact form: check what was sent, then keep it as a draft entry in the
 * "enquiries" collection. Drafts never appear on the public site; the office reads them in the
 * admin under Enquiries.
 *
 * The visitor is told the enquiry arrived only after it has been saved. An email notice to the
 * office is sent as well once email sending is set up (see notifyOffice below); until then each
 * entry records that no notice was sent.
 */

import { env } from "cloudflare:workers";
import { handleContentCreate, handleContentUpdate } from "emdash";
import { getDb } from "emdash/runtime";
import { sql } from "kysely";

export const ROLES: Record<string, string> = {
	contractor: "Main contractor",
	estate: "Estate / property manager",
	specifier: "Architect / surveyor",
	owner: "Building owner",
};

export const SERVICES = [
	"Multi-trade package",
	"Painting & Decorating",
	"Carpentry & Joinery",
	"Window Refurbishment",
	"Timber Repairs",
	"Heritage & Conservation",
	"Specialist Finishes",
] as const;

export interface Enquiry {
	name: string;
	company: string;
	email: string;
	phone: string;
	role: string;
	service: string;
	location: string;
	message: string;
}

export type Errors = Partial<Record<keyof Enquiry, string>>;

const clean = (value: unknown, max: number) =>
	String(value ?? "")
		.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
		.trim()
		.slice(0, max);

export function readEnquiry(input: Record<string, unknown>): Enquiry {
	return {
		name: clean(input.name, 120).replace(/\s+/g, " "),
		company: clean(input.company, 160),
		email: clean(input.email, 200).toLowerCase(),
		phone: clean(input.phone, 30),
		role: clean(input.role, 40),
		service: clean(input.service, 80),
		location: clean(input.location, 160),
		message: clean(input.message, 4000),
	};
}

/** Spam check: a field people never see. Anything in it means a bot filled the form. */
export const isBot = (input: Record<string, unknown>) => String(input.website ?? "").trim() !== "";

export function validate(e: Enquiry): Errors {
	const errors: Errors = {};
	if (e.name.length < 2) errors.name = "Please tell us your name.";
	if (!e.email) errors.email = "Please give an email address, so we can reply.";
	else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.email))
		errors.email = "That email address doesn’t look complete. Please check it, for example name@example.com.";
	if (e.phone && !/^[+()\d\s-]{7,30}$/.test(e.phone))
		errors.phone = "Please use only numbers, spaces and + for the telephone number, or leave it blank.";
	if (e.role && !(e.role in ROLES)) errors.role = "Please choose one of the options.";
	if (e.service && !(SERVICES as readonly string[]).includes(e.service)) errors.service = "Please choose one of the services.";
	if (e.message.length < 10) errors.message = "Please add a sentence about the work: what it is, roughly how much, and when.";
	return errors;
}

/**
 * Spam limits, far above real use for a firm that receives a handful of enquiries a week:
 * - perSender: enquiries from one connection (IP address) in an hour.
 * - perDay: enquiries saved in 24 hours, from everyone. Past this the form asks people to
 *   phone or email instead, so the admin can't be filled with junk.
 * - emailsPerDay: notices sent to the office in 24 hours. Past this enquiries are still saved.
 */
export const LIMITS = { perSender: 5, perDay: 60, emailsPerDay: 20 } as const;

export type Limit = { ok: true; today: number } | { ok: false; reason: "limited" | "busy" };

const hourWindow = () => new Date(Math.floor(Date.now() / 3_600_000) * 3_600_000).toISOString();

/** The sender's IP, hashed so no address is stored. Cloudflare sets this header; locally there is none. */
async function senderKey(request: Request) {
	const ip = request.headers.get("cf-connecting-ip")?.trim();
	if (!ip) return null;
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`ha-enquiry:${ip}`));
	return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

/**
 * Check the limits for an enquiry that's ready to save, and count it against the sender. Uses
 * EmDash's rate-limit table. If the check itself fails the enquiry goes through: losing a real
 * enquiry is worse than letting one extra through.
 */
export async function checkLimits(request: Request): Promise<Limit> {
	try {
		const db = await getDb();
		const since = new Date(Date.now() - 86_400_000).toISOString();
		const today = Number(
			(await sql<{ n: number }>`SELECT count(*) AS n FROM ec_enquiries WHERE created_at >= ${since}`.execute(db)).rows[0]?.n ?? 0,
		);
		if (today >= LIMITS.perDay) {
			console.warn("[enquiry] daily limit reached; enquiry turned away");
			return { ok: false, reason: "busy" };
		}
		const key = await senderKey(request);
		if (key) {
			const count = Number(
				(
					await sql<{ count: number }>`
						INSERT INTO _emdash_rate_limits (key, "window", count)
						VALUES (${`${key}:enquiry`}, ${hourWindow()}, 1)
						ON CONFLICT (key, "window") DO UPDATE SET count = _emdash_rate_limits.count + 1
						RETURNING count`.execute(db)
				).rows[0]?.count ?? 1,
			);
			if (count > LIMITS.perSender) {
				console.warn("[enquiry] sender limit reached; enquiry turned away");
				return { ok: false, reason: "limited" };
			}
		}
		return { ok: true, today };
	} catch (error) {
		console.error("[enquiry] limit check failed; letting the enquiry through:", error);
		return { ok: true, today: 0 };
	}
}

interface SendEmail {
	send(message: { from: string | { email: string; name?: string }; to: string; subject: string; text: string; replyTo?: string }): Promise<unknown>;
}

/**
 * Email the office that an enquiry has arrived. Needs three things that are not set up yet:
 * an EMAIL binding (Cloudflare Email Sending) in wrangler.jsonc, ENQUIRIES_TO (who receives
 * it) and ENQUIRIES_FROM (a sender on a domain verified for sending). Without them nothing is
 * sent and the entry says so. Reply-To is the enquirer, so the office can answer with Reply.
 */
async function notifyOffice(e: Enquiry, adminUrl: string | null): Promise<string> {
	const vars = env as unknown as { EMAIL?: SendEmail; ENQUIRIES_TO?: string; ENQUIRIES_FROM?: string };
	const to = vars.ENQUIRIES_TO?.trim();
	const from = vars.ENQUIRIES_FROM?.trim();
	if (!vars.EMAIL || !to || !from) return "Not sent: email notices are not set up yet";
	const lines = [
		`Name: ${e.name}`,
		e.company && `Organisation: ${e.company}`,
		`Email: ${e.email}`,
		e.phone && `Telephone: ${e.phone}`,
		e.role && `They are a: ${ROLES[e.role] ?? e.role}`,
		e.service && `Service: ${e.service}`,
		e.location && `Site location: ${e.location}`,
		"",
		e.message,
		adminUrl && `\nOpen in the website admin: ${adminUrl}`,
	].filter((line): line is string => typeof line === "string");
	try {
		await vars.EMAIL.send({
			from: { email: from, name: "Hugh Anthony website" },
			to,
			replyTo: e.email,
			subject: `Website enquiry from ${e.name}${e.company ? `, ${e.company}` : ""}`,
			text: lines.join("\n"),
		});
		return `Sent ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`;
	} catch (error) {
		console.error("[enquiry] notice not sent:", error instanceof Error ? error.message : error);
		return "Not sent: the email service returned an error";
	}
}

/**
 * Keep the enquiry as a draft. Returns false (and logs why) if it couldn't be saved.
 *
 * Visitors aren't signed in, and EmDash only hands its write handlers to signed-in requests.
 * So this writes through the database the public pages read from, using EmDash's own create
 * handler, which checks the fields against the collection and records the revision.
 */
export async function saveEnquiry(e: Enquiry, origin?: string, today = 0) {
	try {
		const db = await getDb();
		const result = await handleContentCreate(db, "enquiries", {
			// A neutral slug, so nobody's name appears in an address.
			slug: `enquiry-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
			status: "draft",
			data: {
				title: e.name,
				email: e.email,
				phone: e.phone || null,
				company: e.company || null,
				role: e.role ? (ROLES[e.role] ?? e.role) : null,
				service: e.service || null,
				location: e.location || null,
				message: e.message,
				stage: "New",
				notification_status: "Pending",
			},
		});
		if (!result.success) {
			console.error("[enquiry] not saved:", result.error);
			return false;
		}
		const id = (result as { data?: { item?: { id?: string } } }).data?.item?.id;
		const adminUrl = origin && id ? `${origin}/_emdash/admin/content/enquiries/${encodeURIComponent(id)}` : null;
		// The enquiry is safe from here on: a failed notice is recorded, never shown to the visitor as a failure.
		try {
			const status = today < LIMITS.emailsPerDay ? await notifyOffice(e, adminUrl) : "Not sent: today’s limit for notices was reached";
			if (id) await handleContentUpdate(db, "enquiries", id, { data: { notification_status: status } });
		} catch (error) {
			console.error("[enquiry] notice status not recorded:", error);
		}
		return true;
	} catch (error) {
		console.error("[enquiry] not saved:", error);
		return false;
	}
}
