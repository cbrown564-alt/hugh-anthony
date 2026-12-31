# Project Collateral & Source Material

[January acceptance record](acceptance.md) · [Editor coverage](editability.md) · [Search review](seo-review.md) · [Handover materials](handover/)

The proposal is historical. The 7 December final scope email supersedes the original price and standalone audit. The final total is £4,000 including VAT, split equally between deposit and completion. CMS training and technical SEO implementation are included. The project does not include an ongoing retainer.

These materials live outside the deployed public assets.

- **`proposal/`** — Website & Brand Refresh proposal slide deck (`index.html`, screenshot `assets/`, and local exported PDF).
- **`before-after-deck/`** — Website Rebuild Before/After comparison slide deck (`index.html`, screenshot `assets/`, and local exported PDF).
- **`brand/`** — Logo and trade icon studies. `logo-studies-round-1.html` is the sheet to show the client; `marks/` and `icons/` hold the vector files.
- **`content-to-confirm.md`** — What the client still needs to supply or approve before launch.
- **`sources/`** *(gitignored)* — Raw client handover decks (`.pptx`) and SEO research documents (`.pdf`, `.xlsx`).

## Interactive studies

These four presentations live outside the deployed site. To recreate them from a checkout, run the following commands in the repository root with Node.js. No package installation or CMS is needed.

```sh
node docs/studies/export.mjs
node docs/studies-2/export.mjs
node docs/studies-3/export.mjs
node docs/studies-4/export.mjs
```

Open the resulting HTML files in a browser. They embed the project photographs and use fallback fonts offline. Git tracks the editable sources and ignores the generated copies.

### Round one · Four studies

Open [Four studies](studies/index.html) directly in a browser. The presentation is separate from the site. Replay the same opening three ways, brush colour onto the Haymarket capital, pick a finish from the fan, then use the Cocoa Rooms to draft a site visit request. The brush effect uses one finished photograph. The swatches illustrate project finishes. The draft downloads locally and nothing is submitted.

The portable copy is `docs/studies/Hugh-Anthony.html`.

### Round two · London in detail

Open `docs/studies-2/London.html` alongside round one. The second round uses the atlas entries with photos and adds the embassy and Grosvenor Place to the gallery. Its three tours show project sequences, not walking directions.

Start at Theatre Royal Haymarket, choose **Enter project** and follow **Ornamental relief** to the Cocoa Rooms. Follow the oak floors to the terrace at Stornoway House, then locate it on the atlas. In the gallery, drag the carousel or use the arrows. Switch to the contact sheet to scan the whole collection. Photographs connected to one of the eight buildings open that project from the viewer.

The presentation uses the current local gallery order for the detail pairs. Check those pairs if the gallery changes before rebuilding. The connections are editorial suggestions for review. The hospital captions remain provisional as recorded in the [gallery review](gallery-study/review.md).

### Round three · The decorator’s hand

Open `docs/studies-3/Finishes.html`. Compare the four openings against the same Haymarket photograph. Cutting in follows that particular pediment and would need adjusting for a different building. Gold leaf plays once on entry using colour and light effects on the finished capital photograph. Reduced motion shows the finished images immediately, with explicit replay available.

The sample boards group details by project. The colours are illustrative, not specifications. The swatch book groups photographs by stage of work. Select a strip to open it, then select it again to enlarge it. The arrow keys also move through the boards, stages and enlarged photographs.

### Round four · Footers and the 404 page

Open `docs/studies-4/Footers-and-404.html`. It shows four footers to replace the railings and three 404 pages, using the site’s own stylesheet, logo and footer text. Pick an idea from the bar at the top. **Replay** repeats the ones that move.

- **Footers:** Moulding, Brushed edge, Gold leaf, Colour card.
- **404 pages:** Signwriter, Unfinished wall, Arcade.

The links are inactive. Reduced motion shows each finished state straight away. Rebuild the page after changing `public/site.css`.
