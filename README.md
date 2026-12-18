# Hugh Anthony — Website & EmDash CMS (Cloudflare Workers)

Astro + **EmDash CMS** website for **Hugh Anthony Interiors Ltd** (specialist commercial & heritage painting, decorating, window restoration & replacement, timber repairs, and specialist finishes across London and the South East), deployed to **Cloudflare Workers** with **D1** (SQLite database), **R2** (media library), and **Cloudflare Email Routing** (`/api/enquiry`).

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

Sarah and Tony manage all site content at **`/_emdash/admin`** (built-in EmDash authentication, visual click-to-edit, drafts, revisions, Media Library on R2, and SEO panel):

- **Projects** (`/portfolio/{slug}/`) — Case studies, photos, paint swatches, and homepage featured flags (includes `no-1-palace-street` ready for KEIM).
- **News & Community** (`/#news`) — Team outings, charity events, sponsorships, milestones, photo upload, and direct LinkedIn links.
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

## Cloudflare Production Deployment (D1 + R2 + Email Routing)

1. Create the D1 database and R2 media bucket (once):
   ```bash
   npx wrangler d1 create hugh-anthony-db
   npx wrangler r2 bucket create hugh-anthony-media
   ```
   Add the returned `database_id` to `d1_databases[0]` in [`wrangler.jsonc`](./wrangler.jsonc).
2. Build and deploy:
   ```bash
   pnpm deploy
   ```
3. Visit `https://<your-domain>/_emdash/admin` on first boot to complete the EmDash setup wizard (create Sarah/Tony's admin login and apply the bundled seed content).
4. **Pre-Launch Cutover Checklist (`hughanthony.co.uk`):**
   - Remove `noindex, nofollow` from [`public/_headers`](./public/_headers) and [`src/layouts/Base.astro`](./src/layouts/Base.astro).
   - Add any legacy Wix URLs to [`public/_redirects`](./public/_redirects).
   - Verify `info@hughanthony.co.uk` as a Cloudflare Email Routing Destination Address and onboard `hughanthony.co.uk` so `website@hughanthony.co.uk` can send enquiries.
   - *(Optional)* Configure Cloudflare Turnstile on `/contact-us/` (`data-sitekey` + `npx wrangler secret put TURNSTILE_SECRET_KEY`).
