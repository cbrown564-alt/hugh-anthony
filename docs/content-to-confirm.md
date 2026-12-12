# Content to confirm with Hugh Anthony

What the new site still needs from the client before launch. Nothing on this list is shown on the
site as a placeholder: where a fact is missing, the page leaves it out.

Last updated 9 December 2026.

## 1. Testimonials

The site has none. The four quotes on the earlier draft homepage, and the one on the About page,
were invented stand-ins and have been removed. The homepage ribbon and the About page quote appear
on their own as soon as a testimonial is published in the CMS (Testimonials in the admin).

For each one we need:

- the person's exact words, and their written permission to publish them
- their name, role and company (or agreement on how to credit them if they can't be named)
- the project it refers to

Good candidates, from the projects already on the site: Coniston (Theatre Royal Haymarket), PAYE
(The Cocoa Rooms), and the main contractors on Linen Hall and No. 1 Palace Street.

## 2. Stornoway House case study

The page now carries only what is confirmed: location, trades, one overview paragraph, the
schedule of works (without products), the sash repair drawing and three photographs. To bring it up
to the standard of the Haymarket and Cocoa Rooms pages we need:

| Needed | Notes |
| --- | --- |
| Main contractor, and the end client if it can be named | Shown in the facts panel and on the portfolio card |
| Dates or length of the programme | |
| Listing grade | Historic England lists "Stornaway House, Cleveland Row" as **Grade II** (list entry 1291430, listed 9 January 1970). The draft portfolio card said Grade II*; the CMS content now says Grade II. `site/portfolio/index.html` on staging still says II*. Please confirm. |
| Date of the building | The draft said "early 19th-century" as a guess. Copies of the Historic England entry give 1794–96 by Samuel Wyatt, later altered; check the entry itself. |
| Coating system or product for each line of the schedule | Stucco, sashes, decking, railings and doors |
| Paint colour references | Stucco, sashes, door and railings |
| Whether the building stayed occupied, and the size of the team | Used in the draft "Working around the building" section, which has been removed until confirmed |
| Photographs from before the work, taken from the same spots as the finished ones | For a before-and-after comparison |
| A sentence or two from the main contractor's project manager | See Testimonials above |

## 3. Paint references for colour swatches

Five swatches were sampled from photographs and are labelled "Approximate swatch, from a site
photograph" until the real reference is known:

- Entrance door black (Carpentry & joinery page)
- Wallcovering grey and Tally Office cream (Painting & decorating page)
- Sash white (Window refurbishment page)
- Tally Office cream (The Cocoa Rooms case study)

## 4. Privacy and cookies page

`/privacy` is new and the wording is ours. The client should read and approve it. Points to settle:

- how long enquiries are kept (the page says "as long as we need it to deal with your request")
- who in the office reads enquiries
- whether the firm has a data protection contact other than info@hughanthony.co.uk

## 5. Enquiry form

Enquiries are saved in the CMS (Enquiries in the admin). An email notice to the office is built
but switched off until these are decided:

- which address receives the notices
- which address they are sent from (it must be on a domain the firm controls, verified for sending)

## 6. Approvals

- Permission to name main contractors and clients on the case studies and track record (PAYE,
  Coniston and the others listed on `/portfolio`).
- Permission to use each manufacturer and accreditation logo on the About page.

## 7. Decisions still open

- **Service pages.** The site has a services page and six trade pages. The SEO report recommends
  launching with two (commercial decorating and timber window refurbishment) and adding the other
  four later. The six are kept as built for now.
- **Logo.** Round-one studies are in `docs/brand/`. The site keeps its current "HA" mark until one
  is chosen.

## 8. Access we need

- Wix (to see current settings and plan the domain move)
- Google Search Console for hughanthony.co.uk
- A Google Analytics 4 property, or permission to create one

## 9. One fix on the current live site

On the Wix contact page, the "E-Mail" link opens a message to `info@mysite.com` (the Wix template
address), not `info@hughanthony.co.uk`. Worth correcting now, before the rebuild launches.
