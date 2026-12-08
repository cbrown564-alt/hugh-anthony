# Archived Prototypes

**Do not build on or deploy anything in this directory.**

## Active Site (Single Source of Truth)
- **`../site/`** — Active static production website deployed to Cloudflare Workers via `../wrangler.jsonc` (`https://hugh-anthony.empty-union-f39d.workers.dev/`).

## Archived Items
- **`emdash-site/`** *(local only, gitignored)* — Earlier Astro + EmDash CMS prototype (November–December 2026), superseded by the static Cloudflare site in `../site/`. Its local `node_modules/` has been removed to save disk space; run `pnpm install` inside `emdash-site/` only if you ever need to boot it locally.
- **Earlier case-study preview drafts** — Standalone preview drafts of Theatre Royal Haymarket and The Cocoa Rooms are preserved in Git history (see commits `8036605` and `beb6252`) and now live permanently under `../site/portfolio/<slug>/`.
