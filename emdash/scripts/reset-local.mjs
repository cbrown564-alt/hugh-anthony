/**
 * Throw away the local database and media so the next `npm run dev` starts from the seed again.
 * Local only: it removes this app's .wrangler/state folder and nothing else. Stop the dev server first.
 */
import { rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const state = fileURLToPath(new URL("../.wrangler/state", import.meta.url));
await rm(state, { recursive: true, force: true });
console.log(`Removed ${state}. Start the dev server, then run: node scripts/setup-local.mjs`);
