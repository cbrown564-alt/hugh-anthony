// Add fields and prepare missing content as drafts. Never publish, delete or re-seed.
import { isDeepStrictEqual } from "node:util";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const seed = JSON.parse(readFileSync(new URL("../seed/seed.json", import.meta.url)));
const register = JSON.parse(readFileSync(new URL("../src/data/fallbacks/track-record.json", import.meta.url)));
const additions = {
  projects: ["cta_heading", "cta_body", "show_gallery", "map_x", "map_y"],
  pages: ["map_heading", "map_intro", "enquiry_label", "visit_label", "credential_marks", "capability_pdf", "quotes_heading", "clients_heading", "trades_heading", "trades_intro", "work_heading", "work_intro", "news_heading", "news_intro", "credentials_heading", "story_heading", "credentials_intro", "download_heading", "download_intro", "audience", "picture_caption", "delivery_heading", "delivery_intro", "delivery_detail", "process_steps", "responsibility", "enquiries", "retention", "processors", "hosting", "rights", "footer_intro", "footer_office", "footer_hours", "community_title", "community_copy", "community_quote", "community_credit", "gallery_items"],
  services: ["examples_heading", "examples_intro", "results_heading", "results_intro", "cta_heading", "cta_body", "cta_label", "results", "examples", "scope_heading"],
};
function missingFields(collection, record, data) {
  const allowed = [...additions[collection]];
  if (collection === "services") allowed.push("content", "scope_items");
  if (collection === "projects" && record.slug === "royal-opera-arcade") {
    if (!data.featured_image && !data.fallback_image_path) allowed.push("fallback_image_path", "image_alt", "cover_caption");
    allowed.push("gallery");
  }
  // Keep all user values, including intentionally cleared arrays or strings.
  return Object.fromEntries(allowed.filter(k => data[k] == null && record.data[k] != null).map(k => [k, record.data[k]]));
}

export async function prepare(client, apply = false) {
  const results = [];
  const schema = [];
  const drafts = [];
  // Finish all reads before any write, even for conflicts in the last collection.
  for (const [collection, fields] of Object.entries(additions)) {
    const existing = await client.collection(collection);
    if (!existing.supports?.includes("drafts") || !existing.supports.includes("revisions")) throw new Error("Draft and revision support required on " + collection);
    const desired = seed.collections.find(c => c.slug === collection);
    for (const slug of fields) {
      const before = existing.fields.find(f => f.slug === slug);
      const field = desired.fields.find(f => f.slug === slug);
      if (before) {
        if (before.type !== field.type) throw new Error("Check existing field type for " + collection + "." + slug);
        if (field.validation && !isDeepStrictEqual(before.validation, field.validation)) {
          throw new Error("Check existing validation for " + collection + "." + slug);
        }
        continue;
      }
      results.push("Add field " + collection + "." + slug);
      schema.push({collection, field});
    }
    const bySlug = new Map();
    for await (const item of client.listAll(collection)) {
      if (bySlug.has(item.slug)) throw new Error("Multiple records for " + item.slug);
      bySlug.set(item.slug, item);
    }
    if (!bySlug.size) throw new Error("Expected an existing review CMS with " + collection);
    for (const record of seed.content[collection]) {
      const id = bySlug.get(record.slug)?.id;
      const label = collection + "/" + record.slug;
      if (!id) {
        if ((collection === "projects" && record.id.startsWith("record-")) || (collection === "pages" && record.slug === "privacy")) {
          results.push("New draft " + label);
          drafts.push({collection, record});
        } else results.push("Check missing " + label);
        continue;
      }
      const current = await client.get(collection, id, {raw:true});
      if (current.slug !== record.slug || current.id !== id) throw new Error("Changed identity for " + label);
      if (current.draftRevisionId === undefined) throw new Error("Draft read access required for " + label);
      if (collection === "projects" && current.status !== "published" &&
          register.some(item => item.slug === current.slug)) {
        results.push("Bundled register entry remains visible for " + label + " • check portfolio and map before handover");
      }
      if (current.status !== "published" || current.draftRevisionId !== null || current.scheduledAt || !current._rev) {
        results.push("Skip pending edit or missing revision " + label);
        continue;
      }
      const patch = missingFields(collection,record,current.data);
      if (Object.keys(patch).length) {
        // The generic update endpoint may write through to live data. Existing records are manual only.
        results.push("Review in editor " + label + " • " + Object.keys(patch).join(", "));
      }
    }
  }
  if (apply) {
    if (results.some(line => line.startsWith("Check missing "))) throw new Error("Resolve missing records before applying the plan");
    for (const {collection, field} of schema) await client.createField(collection, field);
    for (const {collection, record} of drafts) {
      await client.create(collection, {slug: record.slug, data: record.data, status: "draft"});
    }
  }
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const baseUrl = process.env.EMDASH_URL;
  const token = process.env.EMDASH_TOKEN;
  if (!["https://hugh-anthony.empty-union-f39d.workers.dev", "http://127.0.0.1:4321", "http://localhost:4321"].includes(baseUrl) || !token)
    throw new Error("Set EMDASH_URL to the review site or local preview and provide EMDASH_TOKEN.");
  const { EmDashClient } = await import("emdash/client");
  const apply = process.argv.includes("--prepare-drafts");
  if (apply && !process.argv.includes("--backup-confirmed")) throw new Error("Back up D1 and media first.");
  console.log(apply ? "Preparing review drafts" : "Read-only plan");
  console.log((await prepare(new EmDashClient({baseUrl,token}),apply)).join("\n"));
}
