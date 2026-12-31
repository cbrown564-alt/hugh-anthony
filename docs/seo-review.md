# Search and migration review

31 December 2026 · [Client workbook, traffic PDFs and URL exports](https://drive.google.com/drive/folders/19gPmV-zFtxgIsVfrfy4aNPqwYvYCykFO)

The agreed work implements the client’s research. Independent volume validation and a new paid SEO audit are outside the final scope. Treat the workbook terms as candidates, without a ranking forecast.

## Existing URLs

The Wix CSV supplies seven paths. Counts below are per path. Visitors and sessions overlap across pages and must not be added together as site totals.

| Wix path | Sessions | Unique visitors | Destination | Behaviour |
| --- | ---: | ---: | --- | --- |
| / | 824 | 695 | / | Retain |
| /about-us | 142 | 126 | /about-us/ | 301 |
| /contact-us | 117 | 105 | /contact-us/ | 301 |
| /portfolio | 52 | 49 | /portfolio/ | 301 |
| /gallery | 44 | 39 | /gallery/ | 301 |
| /services | 43 | 40 | /services/ | 301 |
| /about-us/careers | 1 | 1 | /about-us/ | 301 to nearest retained information |

The release tests exercise the redirect rules in public/_redirects and src/worker.ts, including query preservation. Retain the additional fullscreen, homepage, privacy, former article and image aliases. Recheck on the public domain after switching. If Careers returns, give that URL a dedicated target.

## Page intent and evidence

| Route under /services/ | Lead search intent | Evidence and exclusions |
| --- | --- | --- |
| painting-decorating | Commercial decorators and commercial painting contractors in London | Main contractors, occupied blocks and heritage work. Haymarket and Cocoa Rooms |
| carpentry-joinery | Commercial carpentry and joinery contractors | Door and frame repairs, sash fitting and coordinated workshop supply. Avoid implying manufacture |
| windows | Timber window refurbishment, sash and casement restoration | Linen Hall figures, glazing, draught proofing and repair sequence. Exclude metal and plastic windows |
| timber-repairs | Resin timber repairs and restoration | Repair Care, timber splicing and new sills. Avoid broad damp or pest preservation queries |
| heritage-conservation | Listed building restoration and conservation | Grade-specific work, traditional coatings and period timber. Check grades and contractor credits |
| specialist-finishes | Architectural gilding and traditional signwriting | Gold leaf, tiles and signwriting. Exclude bronzing and faux stone. Confirm attribution |

Keep the homepage focused on London and South East packages, use project pages for named buildings and evidence, and link each enquiry to a relevant trade. Six service pages exist with distinct scopes, four capability rows each and 16 examples overall. Review all six with the directors. Do not add thin county pages.

## Production evidence still required

Preserve available Search Console queries and landing pages before cutover. Sarah reported no prior GA connection and limited historic Console data. Check both public hosts, canonical www URLs, XML sitemap, robots, photo sharing previews, internal links, redirects and page-level Lighthouse SEO on mobile and desktop. Record actual results against the promised 100 target. Review is deliberately noindex. Submit the sitemap after cutover and check indexing separately.

With client approval, test consent and events in GA4 DebugView. Compare qualified enquiries and landing-page clicks monthly using equivalent periods. Reassess new page demand after three to six months. Agree who owns monitoring beyond the two-week support period.
