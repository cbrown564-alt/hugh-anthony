# Content to confirm with Hugh Anthony

What the new site still needs from the client before launch. Nothing on this list is shown on the
site as a placeholder: where a fact is missing, the page leaves it out.

Updated 30 December 2026. This checklist describes the release source. Verify the deployed Worker and stored CMS content separately using [the release checklist](launch.md).

## January review

Tony and James approved the three case studies below on 16 December. Sarah is collecting feedback
on the rest of the website. Confirm the domain transfer arrangements with James before launch.

- [No. 1 Palace Street](https://hugh-anthony.empty-union-f39d.workers.dev/portfolio/no-1-palace-street/) is on the review site with eight photos from [Sarah’s Drive folder](https://drive.google.com/drive/folders/1H-vbm5kAKd--SO4hSP9ubsWPBnnv7e2O). Check any required photo credits before launch. Once the new site is live, verify `https://www.hughanthony.co.uk/portfolio/no-1-palace-street/` and ask Sarah to give Sophie at KEIM the go-ahead for the backlink.
- [St Bartholomew’s Hospital](https://hugh-anthony.empty-union-f39d.workers.dev/portfolio/st-bartholomews-hospital/) has nine project photos in the release files and a cover showing the oak repair. Check their order and captions in the final review. Larger originals of the Great Hall and North Wing photos would help: the copies in Drive are 480 pixels wide.
- [Royal Opera Arcade](https://hugh-anthony.empty-union-f39d.workers.dev/portfolio/royal-opera-arcade/) has a bundled cover and two photos from Sarah’s Drive folder. Confirm that the blue shopfronts show the scheme before our work and that the dark finish is ours. Sarah has asked James about completion shots from Brown & Carroll.
- The curated gallery includes Palace Street, Royal Opera Arcade and 39 photographs in total. Confirm that the before, prepared and gilded photographs at Theatre Royal Haymarket show the same column capital, and whether the finished Palace Street photographs, which came from a Drive folder marked “enhanced”, have been retouched.
- Confirm how gilding is delivered. The site credits specialist gilder Janet Carey at Theatre Royal Haymarket, so the Specialist finishes page no longer says the work is done in house.
- Carpentry & Joinery and Heritage & Conservation have no icon in the brand guidelines. They are shown without one unless the directors commission a matching pair.
- PAYE approved use of its logo. Compare the current logo with Sarah’s artwork when she shares it.
- Sarah is preparing Brooks’s Club and completing the project map spreadsheet. Check the first tab before moving pins, describing the Putney window work or counting Smithfield Market separately from the Cocoa Rooms.

## 1. Testimonials

The PAYE testimonial was shortened on 14 December at Sarah’s request. Check the approved
wording and attribution of any additional testimonials before publication.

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

Six swatches were sampled from photographs and are labelled "Approximate swatch, from a site
photograph" until the real reference is known:

- Entrance door black (Carpentry & joinery page)
- Wallcovering grey and Tally Office cream (Painting & decorating page)
- Sash white (Window refurbishment page)
- New timber splice (Timber repairs page)
- Tally Office cream (The Cocoa Rooms case study)

## 4. Privacy and cookies page

`/privacy` is new and the wording is ours. The client should read and approve it. Points to settle:

- how long enquiries are kept (confirm the retention period for correspondence, attachments and legal obligations)
- who in the office reads enquiries
- whether the firm has a data protection contact other than info@hughanthony.co.uk

## 5. Enquiry form

The project owner confirmed info@hughanthony.co.uk as the destination. The Worker configuration specifies sending enquiries from `website@hughanthony.co.uk` to
`info@hughanthony.co.uk`. Verify the domain and destination, then arrange a test with the
office and confirm receipt, including attachments.

## 6. Approvals

- Permission to name main contractors and clients on the case studies and track record (PAYE,
  Coniston and the others listed on `/portfolio`).
- Permission to use each manufacturer and accreditation logo on the About page.

## 7. Decisions still open

- **Service pages.** The site has a services page and six trade pages. The SEO report recommends
  launching with two (commercial decorating and timber window refurbishment) and adding the other
  four later. The six are kept as built for now.
- **Branding.** The header and footer use the approved primary logo. Ask the directors for
  feedback on the cream header and overall colour scheme.

## 8. Access we need

- Wix (to see current settings and plan the domain move)
- Google Search Console for hughanthony.co.uk
- A Google Analytics 4 property, or permission to create one

## 9. One fix on the current live site

On the Wix contact page, the "E-Mail" link opens a message to `info@mysite.com` (the Wix template
address), not `info@hughanthony.co.uk`. Have the Wix owner correct both link targets and verify before cutover.
