# Hugh Anthony — Website & EmDash CMS (Cloudflare Workers)

Astro + **EmDash CMS** website for **Hugh Anthony Interiors Ltd** (specialist commercial & heritage painting, decorating, window restoration & replacement, timber repairs, and specialist finishes across London and the South East), deployed to **Cloudflare Workers** with **D1** (SQLite database), **R2** (media library), and **Cloudflare Email Routing** (`/api/enquiry`).

## January review

Start with [release evidence and open decisions](docs/acceptance.md), [editing coverage](docs/editability.md) and [the search migration](docs/seo-review.md). The [handbook, walkthrough, transcript and logos](docs/handover/) are private handover files.

Home controls the shared credential list, capability statement, map introduction and homepage section copy. Pages shares a field list. Use the fields appropriate to the selected page. A new PDF is served through /capability-statement.pdf after publishing Home. Use the original bundled file as the fallback. On a new project, switch Full Case Study Page off for a register-only listing.

## Architecture Overview

```text
hugh-anthony/
├── astro.config.mjs              # Astro SSR + @astrojs/cloudflare + EmDash (D1 + R2)
├── wrangler.jsonc                # Cloudflare Workers bindings (DB, MEDIA, ENQUIRY_EMAIL, crons)
├── seed/
│   └── seed.json                 # EmDash schema + seeded collections (projects, news, testimonials, clients, services, pages)
├── src/
│   ├── live.config.ts            # EmDash live content collection loader
│   ├── worker.ts                 # Cloudflare Worker entrypoint (EmDash handler + scheduled publishing)
│   ├── layouts/Base.astro        # Shared branded header/footer + EmDash Head/Body hooks
│   ├── components/CmsImage.astro # Media Library (<Image>) with bundled fallback support
│   ├── data/fallbacks/           # Preserved rich layouts, London Atlas, and historical track record
│   └── pages/
│       ├── index.astro           # Homepage (hero, testimonials + client logos, atlas, trades, portfolio, news)
│       ├── services/             # /services/ hub + /services/[slug]/
│       ├── portfolio/            # /portfolio/ hub + /portfolio/[slug]/
│       ├── gallery/index.astro   # Photo wall with trade filters and a keyboard-accessible viewer
│       ├── about-us/index.astro  # Primary logo, editable story, credentials & accreditations
│       ├── contact-us/index.astro# Interactive Tender / Visit / PQQ form (kept safely in code)
│       └── api/enquiry.ts        # POST /api/enquiry via Cloudflare Email Routing
├── public/                       # Static brand assets, CSS/JS, icons, photos, capability statement PDF
├── docs/                         # Proposal & before/after decks (non-deployed)
└── archive/                      # Superseded prototypes (do not deploy)
```

## EmDash CMS Collections (`/_emdash/admin`)

Sarah and Tony can manage the collections below after editor access and field setup at **`/_emdash/admin`** (built-in EmDash authentication, visual click-to-edit, drafts, revisions, Media Library on R2, and SEO panel):

- **Projects** (`/portfolio/{slug}/`) — Case studies, photos, paint swatches, and homepage featured flags (includes `no-1-palace-street` ready for KEIM).
- **News & Community** (`/news/`) — Team outings, charity events, sponsorships, milestones, photo upload, and direct LinkedIn links.
- **Testimonials** — Approved client quotes displayed in the homepage banner.
- **Clients & Partners** — Client logos and partner marks displayed alongside the testimonials banner.
- **Specialist Trades** (`/services/{slug}/`) — Editable trade copy, scope capabilities, and hero photos.
- **Pages** — Editable headings, intros, and body copy for Home, About Us, Services, Portfolio, Gallery, and Contact Us (the `/contact-us/` form itself stays in code).

### Editing a case study

Open **Projects** in EmDash. All detail pages use `src/pages/portfolio/[slug].astro`. The **Full Case Study Page** switch selects projects for the portfolio and related links. The title, summary and lead swatch also appear on project cards.

Use **Full Case Study Story** for the overview, **Additional finishes** for extra swatches and **Schedule of works** for one row per element. In **Project Photos**, keep photos with the same group heading together. Drag rows to set their order. A Media Library photo takes precedence over the bundled path in that row. Leave optional sections empty to omit them.

New installations get six full case studies from `seed/seed.json`. The review CMS already contains the three stories approved on 16 December. It uses Media Library photos for St Bartholomew’s Hospital, while new installations use bundled copies. Check existing content before importing any missing records. A code deployment alone does not update stored content.

## Social sharing images

The **SEO → OG Image** field in EmDash overrides a page’s default sharing image. Pages without a dedicated card use the homepage image.

To change the default cards, edit the routes, titles and photo paths in `scripts/social-images.mjs`, then run `pnpm images:social` with Google Chrome installed and Google Fonts accessible. Check the rendered JPEGs and include `public/og-image.jpg`, `public/share/` and `src/lib/social-images.json` in the same deployment. Each card’s URL changes when its image changes.

## Local Development

```bash
pnpm install
pnpm dev
```

- **Public site:** `http://localhost:4321/`
- **EmDash Admin UI:** `http://localhost:4321/_emdash/admin`
- **Dev quick-login (localhost only):** `http://localhost:4321/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`
- **Production build:** `pnpm build`

## Review, deployment and launch

Read [the release checklist](docs/launch.md) and [client content checks](docs/content-to-confirm.md) before deploying. Use the existing Cloudflare resources. Run `pnpm test:release`, `pnpm exec astro check` and `pnpm build`. The review host stays out of search results through hostname checks. Only the two approved public hosts allow indexing.

The CMS migration is separate. Never re-seed a populated database. A fresh install includes six case studies, an editable gallery selection and service content. Existing installations can use bundled defaults until reviewed drafts are published. The website form, illustrations and some bespoke layout sections stay in code. See the editing audit for the complete exceptions.
