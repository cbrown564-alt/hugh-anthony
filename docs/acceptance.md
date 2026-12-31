# January release and acceptance record

31 December 2026 · Prepared for Conor Brown and the Hugh Anthony team

**Decision** — ready for a supervised review after the existing CMS has been reconciled. Public switch pending. No production DNS changes, outgoing client messages or live form submissions were made in this review.

## Delivery record

| Work | Evidence | Result |
| --- | --- | --- |
| Editing scope | [Collection audit](editability.md) | Six collections checked. Added controls for routine copy, evidence, photographs, marks, metadata and downloads. Exceptions below |
| Drive reconciliation | [January decisions](content-to-confirm.md) | Three approved stories, supplied testimonials and PAYE artwork checked. Additional decisions separated from optional requests |
| Search and Wix migration | [Mapping](seo-review.md) | Seven exported paths covered. Six service topics mapped. Public indexing and production scores pending |
| Browser | [Repeatable test](../scripts/browser-review.mjs) | 20 paths at 1440 × 900 and 390 × 900. All 40 passed on local Chromium |
| Handover | [Handbook](handover/Hugh-Anthony-CMS-Guide.pdf), [walkthrough](handover/Hugh-Anthony-CMS-Walkthrough.mp4), [transcript](handover/Walkthrough.md), [artwork](handover/Hugh-Anthony-Brand-Assets.zip) | Files checked into the private repo. Client delivery and actual account training pending |

## What was exercised

- Local EmDash 1.7.1 with disposable D1 and R2 equivalents, using an administrator. Edited No. 1 Palace Street. A signed preview showed the replacement summary while an independent visitor still saw the original. Published and checked the new paragraph and portfolio card. Restored the previous revision. The visitor saw the newer version until the restored draft was published again.
- Created a new project with Save draft. Verified that it was absent from the public register. Confirmed Publish now creates a full case study by default. Switched Full Case Study Page off and verified the public project address resolved to its register anchor. Unpublished the training project.
- Edited the Home trades heading and verified the private preview reached the homepage through /home. Discarded the test draft. Changed Gallery’s description and verified the rendered metadata. Uploaded a library image, edited its description and dragged the first two rows into a new order. Fixed the viewer attempting to load a media ID as a filename. Verified a decoded 1440-pixel image and the edited alternative text before and after reordering.
- Uploaded and selected the capability statement. Checked that the existing download remained available in draft and the published replacement delivered a PDF from the local media store. Both returned 200 and PDF signatures. The previous direct static file URL continues to serve the bundled original. Use /capability-statement.pdf for new links.
- Checked all page titles, single H1s, descriptions, canonicals, review robots policy, horizontal overflow, image decoding and alt attributes. Exercised mobile navigation, area/index controls, trade and news filters, keyboard gallery opening, advance and Escape, and all three enquiry tabs. The phone-width run requests reduced motion. Remote fonts and third-party requests were excluded from the local suite.
- axe-core 4.14.1 reported zero violations across 40 local runs for the WCAG 2.0 and 2.1 A and AA tags. Automated checks cannot establish full accessibility. Repeat with client devices, keyboard and screen reader. The suite used Chromium, without a physical iPhone or Safari run.
- Hosted review Worker, read-only Chromium checks at desktop and phone widths. Home, Gallery, Palace Street and Contact returned 200 with noindex. The revised gallery script and 39 triggers were present. Phone menu, gallery dialog and Tender, Visit and PQQ tabs responded. /about-us/careers and /services reached their intended slash URLs with a test query intact. Hosted smoke checks excluded image downloads. This verifies visible behaviour only, not a specific Worker version or the state of private records.
- Validated seed and ran 23 release tests including simulated form delivery, missing bindings, failure, uploads and consent behaviour. Type checks and production build passed. No Microsoft 365 receipt, real Turnstile or GA4 DebugView result is inferred.
- Verified all 20 PDF pages, contents links, outline and rendered crops. Reviewed the 151-second recorded demonstration, speech, chapter structure and caption layout. All 20 brand archive entries passed integrity and format checks. Web and archive logos agree after normalising SVG line endings. Four single-colour marks contain no embedded raster imagery. The photographic primary retains its three pictures.

## Provenance and exceptions

[Shared Drive](https://drive.google.com/drive/folders/1T1zuxctSwIRXQy1D5OuTgheLZgq204BU) contains artwork, community copy, testimonials, search exports and project folders. The review compared supplied draft text, file inventories, key claims and selected originals. It does not certify every image’s rights or every photograph’s subject. The original PAYE email confirms Dominic Peachey despite the shorter spelling in the Word summary. The RGB PNG supplied by Sarah now replaces the smaller site copy. Club permission is recorded in Sarah’s 18 December email. No unverified map locations or invented case studies were added.

A new local installation reported a news media-usage indexing error on first dev sign-in, after importing sample records. For this disposable environment the documented local setup option with content=0 finished sign-in without importing the records twice. The site then exposed all six collections. This does not prove that the media-usage index is complete. Check media usage before cleanup. Do not use development setup on the hosted database. Existing records must be reconciled via the [release checklist](launch.md).

## Hosted review check on 31 December 2026

Cloudflare showed Worker version 34f8a646 alongside the Editor test commit da833fc. The bound D1 database had 89 fields, eight published projects, eleven draft projects, seven published pages and six published services. None of those three collections showed a pending revision or scheduled publication. All three support drafts and revisions. No account had the Editor role. The passkey attempt timed out and EmDash reported no email provider for magic links. The enquiry binding does not establish CMS sign-in delivery.

A private recovery package holds a D1 Time Travel bookmark, a SQLite export of ten editorial tables and all eight JPEG originals. The private R2 bucket also contained two older JSON backups from 30 December. The export covers 47 content records, 68 revisions, six collection definitions, 89 field definitions and eight media rows. It excludes accounts, operational tables, triggers, taxonomy links and settings. Take a full D1 export before changing the hosted installation. Keep the recovery package out of Git.

On a disposable copy, all JPEGs matched the CMS dimensions, byte counts and stored checksums and survived a local R2 round trip. The local media index initially referred to the fixture’s old collection IDs. Remapping those local references to the imported IDs allowed the EmDash client to add 42 fields and one Privacy draft. All original rows and column values survived. Database integrity passed. The second plan required zero additions and preserved the eleven project drafts and Privacy draft.

**Publication caveat.** All eleven unpublished projects have matching titles and summaries in the bundled register. The portfolio and regional map use that independent source when no published entry exists. Unpublishing alone cannot withdraw those listings. The planner now flags this. Agree the register with Sarah before removing the fallback or publishing anything.

The remaining review covers six project calls to action, Home, About, Services, Portfolio and all six service entries. Compare each value with the current version before saving drafts. Check the media index on the actual host, confirm the editor account and repeat the publishing and recovery test there. No hosted CMS data was changed in this check.

The restored review copy passed 40 Chromium checks at desktop and mobile widths, including the automated accessibility checks. The release suite now contains 24 passing tests. On the first Editor sign-in the welcome dialog blocked navigation. The browser test now verifies the Editor role in that dialog and dismisses it. The restored copy passed draft isolation, private preview, publication, revision recovery and republication on Palace Street with a separate anonymous visitor checking the detail and register views. This used a local Editor identity.

## Initial fixture rehearsal and Editor check

The local rehearsal used the 89-field schema from 182480f and a copy of its existing database. The application added 42 fields through the EmDash client and created Privacy as a draft. The second plan proposed zero new fields and zero new records. All original columns matched across 19 projects, seven pages and six services. SQLite integrity passed. Sixteen records still needed editorial review for missing values. These counts describe the fixture only.

The preparation script now checks all collections before writing. Missing required records, unreadable draft state, changed identities, incompatible validation, duplicate slugs or missing revision support block application. Pending changes are skipped. Writes use separate API calls. If interrupted, inspect the new plan before continuing. Reserve a quiet editing window because a competing edit could arrive after preflight.

### Repeating the Editor check

Use an isolated local checkout and a disposable seeded database with the original Palace Street summary, no open draft and only the local development user. Stop Astro. In that checkout only, set the development account to Editor with the following command and check that exactly one row changed.

```sh
pnpm exec wrangler d1 execute hugh-anthony-db --local --command="UPDATE users SET role=40 WHERE email='dev@emdash.local' AND role=50 AND (SELECT count(*) FROM users)=1"
```

Restart the local development server at 127.0.0.1 on port 4321. Run the test in another terminal with CHROME pointing to Chromium.

```sh
DISPOSABLE_EDITOR=yes node scripts/editor-review.mjs
```

The test publishes a temporary sentence on the disposable site. Discard the fixture after the run, especially if interrupted. Never use development setup or this role change on the hosted site.

Chromium passed with the local session verified as role 40. The private preview showed the edited paragraph, while an independent visitor saw the original on both the project page and portfolio card. Publishing updated both. Restoring the previous revision showed the original in preview and left the published change visible until republication. Both public views then matched the original. The admin user list returned 403 for the Editor during this flow. No additional privileges were granted. Repeat with the named hosted editor after backup and review.

## Repeatable checks

Use the pinned dependencies with a local seeded server on 127.0.0.1:4321. Set CHROME to a Chromium executable and AXE_PATH to axe-core 4.14.1’s axe.min.js for the accessibility pass. Without AXE_PATH only the structural and interaction checks run. The script does not submit enquiries.

```sh
pnpm exec emdash seed seed/seed.json --validate
pnpm test:release
pnpm exec astro check
pnpm build
node scripts/browser-review.mjs
```

## Sign-off ledger

| Required evidence | Responsible | Status |
| --- | --- | --- |
| Current Wix email target, retained access and 18 January renewal decision | Sarah and James Reeves | Open |
| Worker release ID, D1 export, R2 inventory and tested restoration | Conor / Cloudflare administrator | Open |
| Field migration plan, editor conflicts resolved, preview and publish on actual editor permissions | Conor and Sarah | Open |
| Final content, permissions, privacy, service scope and editorial exceptions | Sarah, Tony and James at Hugh Anthony | Open |
| Confirm mail administrator, DNS snapshot, outbound sender, office receipts with attachments, replies and rollback operator | Conor, Soda IT and Sarah | Open |
| GA4 consent tests, Search Console access and hosting ownership | Conor and client account owner | Open |
| 45-minute training, recovery access, delivery receipt and written release approval | Conor, Sarah and directors | Open |
| Public switch, full live checks, SEO results and KEIM release | Conor, DNS owner and Sarah | Open |
| Payment reconciliation, balance on completion, launch date and two-week support dates | Conor | Open |

Record the date, operator, supporting link and rollback point beside each decision. Keep tokens, private enquiries, database backups and client credentials out of Git.
