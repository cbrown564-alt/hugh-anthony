# Hugh Anthony — Website & Project Repository

Static website and project collateral for **Hugh Anthony Interiors Ltd** (specialist commercial & heritage painting, decorating, timber window refurbishment, and restoration contractors across London and the South East).

## Repository Structure

```text
hugh-anthony/
├── site/                         # Production static website (deployed via Cloudflare Workers)
│   ├── index.html                # Homepage (hero, testimonials, London project map, selected work)
│   ├── site.css                  # Shared design system & layout stylesheet
│   ├── site.js                   # Progressive interactions (mobile nav, tabs, filters, lightbox)
│   ├── _headers                  # Cloudflare response headers (currently staging noindex)
│   ├── _redirects                # Legacy root case-study URL 301 redirects
│   ├── og-image.jpg              # Default Open Graph social preview card
│   ├── Hugh-Anthony-Capability-Statement.pdf
│   ├── img/                      # Photography, project galleries & accreditation logos
│   ├── services/                 # Services hub + 6 dedicated trade pages
│   │   ├── painting-decorating/
│   │   ├── carpentry-joinery/
│   │   ├── windows/
│   │   ├── timber-repairs/
│   │   ├── heritage-conservation/
│   │   └── specialist-finishes/
│   ├── portfolio/                # Portfolio index & full project case studies
│   │   ├── theatre-royal-haymarket/
│   │   ├── cocoa-rooms/
│   │   └── stornoway-house/
│   ├── gallery/                  # Before/after comparisons & filterable photo wall
│   ├── about-us/                 # Company history, accreditations & policies
│   └── contact-us/               # Tender & package enquiry details
├── emdash/                       # The same site rebuilt on the EmDash CMS (not yet deployed; see emdash/README.md)
├── docs/                         # Non-deployed decks & client source material
│   ├── proposal/                 # Website & Brand Refresh proposal deck
│   ├── before-after-deck/        # Website Rebuild Before/After comparison deck
│   ├── brand/                    # Logo & trade icon studies (round one)
│   ├── content-to-confirm.md     # What the client still needs to supply or approve
│   └── sources/                  # Raw client handovers (.pptx) & SEO research (gitignored)
├── archive/                      # Superseded prototypes (do not deploy)
└── wrangler.jsonc                # Cloudflare Workers Static Assets configuration
```

## Two builds

- **`site/`** is the static build on staging. It stays as it is until the CMS build replaces it.
- **`emdash/`** is the CMS build on the `emdash-port` branch: the same pages, with projects,
  testimonials and enquiries managed in EmDash, plus canonical links, a sitemap, a working enquiry
  form and consent-gated analytics. It has not been deployed. See [`emdash/README.md`](./emdash/README.md).

The sections below describe the static build.

## Local Development & Deployment

The site is pure static HTML, CSS, and vanilla JavaScript with zero build step. Cloudflare Workers serves [`site/`](./site) directly as static assets via [`wrangler.jsonc`](./wrangler.jsonc).

```bash
# Preview locally with Cloudflare Workers runtime (honours _headers and _redirects)
npx wrangler dev

# Deploy to Cloudflare Workers
npx wrangler deploy
```

You can also serve `site/` with any static file server during quick edits (e.g. `npx serve site`).

## Pre-Launch Cutover Checklist (`hughanthony.co.uk`)

Before pointing the production domain at Cloudflare:
1. Remove `X-Robots-Tag: noindex, nofollow` from [`site/_headers`](./site/_headers) and `<meta name="robots" content="noindex, nofollow">` from `site/**/*.html`.
2. Update `og:url` and `og:image` hostnames from `https://hugh-anthony.empty-union-f39d.workers.dev` to `https://www.hughanthony.co.uk` (or canonical domain).
3. Finalise remaining draft placeholders (`[...]` / `CONFIRM` tags on `site/portfolio/stornoway-house/index.html` and illustrative testimonial placeholders on `site/index.html`).
