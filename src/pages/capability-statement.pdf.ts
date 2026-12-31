import type { APIRoute } from "astro";
import { getEmDashEntry } from "emdash";

// Keep the old public PDF available while an editor prepares a replacement.
export const GET: APIRoute = async () => {
  const { entry } = await getEmDashEntry("pages", "home");
  const file = entry?.data.capability_pdf;
  const source = file?.src || file?.url;
  const key = file?.meta?.storageKey;
  const safe = (s: unknown): s is string =>
    typeof s === "string" && /^[\w.-]+\.pdf$/i.test(s) && !s.includes("..");
  const prefix = "/_emdash/api/media/file/";
  const name = source?.startsWith(prefix) ? source.slice(prefix.length) : undefined;
  const asset = safe(key) ? key : safe(name) ? name : undefined;
  const location = asset && file?.mimeType === "application/pdf"
    ? prefix + asset : "/Hugh-Anthony-Capability-Statement.pdf";
  return new Response(null, {status:302, headers:{Location:location,"Cache-Control":"no-store"}});
};
