# Hugh Anthony website on EmDash

The same site as [`../site`](../site), rebuilt on EmDash (a CMS that
runs on Astro and Cloudflare) so the firm can add and edit projects themselves.

`../site` and its staging deploy are untouched. This app has never been deployed.

## What is editable in the CMS

| In the admin | What it drives |
| --- | --- |
| **Projects** | Every row of the track record on `/portfolio`. Tick "full case study" and the project also gets a card at the top of `/portfolio` and its own page at `/portfolio/<slug>`. |
| **Testimonials** | The ribbon on the homepage and the quote on the About page. Both are left out while none is published. |
| **Enquiries** | Filled in by the contact form. Entries stay as drafts and never appear on the site. |

Everything else (the homepage, services pages, gallery, About, Contact, Privacy) is a file in
`src/pages`, carried over from the static build.

## Run it locally

```bash
npm install
npm run dev
```

The first start creates an empty local database with the content model. Load the projects and their
photographs (about two minutes; it downloads 38 photographs from the staging site):

```bash
npm run setup:local
```

Then sign in to the admin at `/_emdash/api/setup/dev-bypass?redirect=/_emdash/admin`. That shortcut
works on localhost only.

If the dev server picks a port other than 4321, give its address:
`node scripts/setup-local.mjs http://localhost:4323`.

To start again from the seed, stop the dev server, then:

```bash
npm run reset:local
```

This deletes `.wrangler/state` (the local database and uploads) and nothing else. The seed never
overwrites entries that already exist, so a changed seed needs a reset to show up locally.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run seed:build` | Rebuilds `seed/seed.json` from the pages in `../site`. Run it only while `../site` is still the source; once content is edited in the CMS, the CMS is the source. |
| `npm run check:parity` | Compares each page with `../site`: title, description, text, links, image descriptions and ids. Needs the dev server running. |
| `npm run typecheck` | Type-checks the project. |
| `npm run build` | Production build into `dist/`. |
| `npm run types` | Regenerates `worker-configuration.d.ts` after a change to `wrangler.jsonc`. |

## Launch switch

`src/lib/site.ts` holds the settings that change at launch:

- `SITE_URL` is the address the finished site will use. Canonical links, share tags, the sitemap
  and the company details for search engines are built from it wherever the app is running.
- `LAUNCHED` is `false`. While it is, every page carries `noindex, nofollow` and `robots.txt` names
  no sitemap. Set it to `true` in the same change that moves the domain.
- `GA_MEASUREMENT_ID` is empty, so visitor statistics are off: no banner, nothing loaded from
  Google. With an ID set, Google Analytics still loads only after a visitor chooses "Allow".

`noindex` is a tag in each page. Files served directly (photographs, the capability statement PDF)
don't carry it; `../site/_headers` does this for the static build with a response header.

## How this build differs from `../site`

`npm run check:parity` reports these, and they are intended:

- **Stornoway House** carries only confirmed content. The bracketed placeholders, "CONFIRM" tags,
  "Why:" notes, the before-and-after slider and the invented feedback quote are gone. Its portfolio
  card says Grade II (Historic England list entry 1291430), not Grade II*.
- **Testimonials.** The four invented quotes on the homepage and the one on the About page are
  removed.
- **Swatch notes.** "Sampled from photo · ref TBC" reads "Approximate swatch, from a site
  photograph".
- **Project cards** on `/portfolio` and under "More projects" are drawn from one set of fields per
  project, so a few lines of card text are worded slightly differently from page to page than before.
- **Contact page.** The form posts to `/api/enquiry` and has a hidden spam-trap field. The mobile
  menu has the "Call" link, as every other page already did.
- **Every page** has a "Privacy & cookies" link in the footer, a canonical link, share tags built
  from `SITE_URL`, and a favicon.
- Addresses have no trailing slash (`/services/windows`), matching the current live site.
  `/stornoway-house`, `/cocoa-rooms` and `/theatre-royal-haymarket` redirect to `/portfolio/…`.

Layout was compared at 390, 768 and 1440 pixels wide at the point of the first port: 38 of 45
page-and-width combinations matched the static build to the pixel height of every section, and the
other seven were Stornoway House and the reworded project cards.

## Enquiries

The contact form saves each enquiry as a draft in **Enquiries** and tells the visitor it arrived
only after the save succeeds (`src/lib/enquiries.ts`, `src/pages/api/enquiry.ts`). It limits one
connection to 5 an hour and the whole site to 60 a day.

An email notice to the office is written but off. Each entry's "Email notice to the office" field
says "Not sent: email notices are not set up yet" until all three exist:

- a `send_email` binding named `EMAIL` in `wrangler.jsonc` (Cloudflare Email Sending)
- `ENQUIRIES_TO`: who receives the notices
- `ENQUIRIES_FROM`: a sender on a domain verified for sending

## Staging

This build is deployed at https://hugh-anthony-web.empty-union-f39d.workers.dev (first deployed on
10 December 2026). The worker is named `hugh-anthony-web`, so deploying it cannot replace the static
staging site (`hugh-anthony`).

What exists on Cloudflare, all named in `wrangler.jsonc`:

- D1 database `hugh-anthony-web` (Western Europe)
- R2 bucket `hugh-anthony-web-media`
- KV namespace `hugh-anthony-web-session` (the `SESSION` binding the Cloudflare adapter needs)
- the `IMAGES` binding (Cloudflare Images)

To deploy a change: `npm run build`, then `npx wrangler deploy`.

How the starting content got there: `node scripts/setup-local.mjs <staging address>` ran the setup
step with the seed, and the worker downloaded the photographs from the static staging site. That
download needs the `global_fetch_strictly_public` compatibility flag; without it Cloudflare answers
404 when one worker on this account's `workers.dev` address fetches another. The seed never
overwrites, so running it again changes nothing that already exists.

The first admin account has been created, with a passkey. A passkey belongs to the address it was
made on, so it has to be made again when the site moves to `www.hughanthony.co.uk`.

Photographs are resized on request by the `IMAGES` binding. Two things make that work, and both
need attention when the site moves or a layout changes:

- `astro.config.mjs` lists every host the site is served from (`MEDIA_HOSTS`). A production build
  only resizes photographs for hosts on that list; on any other host they are served at full size
  with no error. Add a host there before pointing a new address at the worker.
- `src/lib/images.ts` tells the browser how wide each photograph is drawn, so it picks a file of
  the right size. The widths follow the breakpoints in the two style sheets; change them together.

Cloudflare counts each photograph at each width once a month, and the free plan covers 5,000 of
those (see https://developers.cloudflare.com/images/pricing/). The 38 starting photographs use a few
hundred.

Not yet working or not yet checked on staging:

- The enquiry form has been tested locally only.
- How the client signs in is undecided: a passkey, or a link sent by email, which needs email
  sending set up.
