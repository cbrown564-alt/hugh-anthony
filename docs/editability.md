# What the team can change

31 December 2026 · Audit of 43f0b14 before January review

The 3 December email promises editable text, photos and SEO metadata. Layout and enquiry logic stay with the developer. This inventory traces the six collections in seed/seed.json to their Astro renderers. A field in the schema alone does not count as editable. Check both the rendered page and any other page which uses the value.

| Editor location | Working paths in source | Gaps to test or close |
| --- | --- | --- |
| Pages → Home | Hero, lead, call to action, footer intro, office and hours | Section headings, service, portfolio and news introductions, hero alternative, credentials, download |
| Pages → About Us | Intro, story, community quote and attribution, closing invitation | Story heading, team picture and caption, audience, credentials, download description |
| Pages → Services | Intro and invitation | Trade heading, two delivery paragraphs and heading |
| Specialist Trades | Hero, summary, overview and scope rows | Example photos and text, statistics, invitation and contact link. Keep the technical diagram in code |
| Pages → Portfolio | Hero and lead | Register heading and description, closing invitation fields unused |
| Projects | Titles, client, scope, location, colours, story, schedule, photos, card placement | Closing invitation fixed. Test data for short register entries, full stories and old media IDs separately |
| Pages → Gallery | Curated rows and optional project photos | Closing invitation fields unused. Check generated pairs and image descriptions |
| News & Community, Pages → News | Archive and homepage, photo, badge, date, category, LinkedIn, intro and invitation | Test sorting and public link after editing |
| Clients & Partners, Testimonials | Logos, attribution and quotation | Check both strips on mobile and ensure permissions match artwork |
| Pages → Contact Us | Introduction | Keep form fields, validation and delivery in code. Office details recur across templates |
| Privacy | No entry | Add editable policy text and metadata without removing conditional consent controls |
| Shared layout | Menu, site settings, SEO panel and social image override | Validate title and description precedence on page, project and service. Check download destinations and company contacts |
| Atlas | Central artwork coordinates on projects | Verify spreadsheet before placing pins. New regions and drawing changes require design work |

## Acceptance exercise

Use a disposable database. Save a distinctive draft, check public isolation, preview, publish, reload in another browser context, then restore the previous version. Check an image replacement and alt text, reorder two rows, verify a page-specific description and check a short project does not acquire a broken link. Repeat on review with an editor account after backups. Confirm any exceptions with the directors before handover.
