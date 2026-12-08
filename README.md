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
├── worker/
│   └── index.js                  # Cloudflare Worker API (/api/enquiry via Cloudflare Email Routing)
├── docs/                         # Non-deployed decks & client source material
│   ├── proposal/                 # Website & Brand Refresh proposal deck
│   ├── before-after-deck/        # Website Rebuild Before/After comparison deck
│   └── sources/                  # Raw client handovers (.pptx) & SEO research (gitignored)
├── archive/                      # Superseded prototypes (do not deploy)
└── wrangler.jsonc                # Cloudflare Workers Static Assets + send_email configuration
```

## Local Development & Deployment

The site is pure static HTML, CSS, and vanilla JavaScript with zero build step, paired with a zero-dependency Cloudflare Worker ([`worker/index.js`](./worker/index.js)) that handles `POST /api/enquiry` with MIME attachments via Cloudflare Email Routing. Cloudflare Workers serves [`site/`](./site) directly as static assets via [`wrangler.jsonc`](./wrangler.jsonc).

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
4. **Enable Cloudflare Email Routing for `hughanthony.co.uk`:**
   - Verify `info@hughanthony.co.uk` as an Email Routing **Destination Address** in the Cloudflare dashboard (matches `send_email[].destination_address` and `vars.ENQUIRY_TO` in [`wrangler.jsonc`](./wrangler.jsonc)).
   - Ensure `hughanthony.co.uk` is onboarded to Cloudflare Email Routing so `vars.ENQUIRY_FROM` (`website@hughanthony.co.uk`) is authorised to send.
5. **(Optional) Enable Cloudflare Turnstile on `/contact-us/`:**
   - Create a Turnstile widget for `hughanthony.co.uk`, set `data-sitekey="..."` on `#turnstile-slot` in `site/contact-us/index.html`, and run `npx wrangler secret put TURNSTILE_SECRET_KEY`.
