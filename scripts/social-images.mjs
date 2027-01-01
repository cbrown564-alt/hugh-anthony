import { chromium } from "playwright-core";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

// The title is set line by line so the composition survives typeface updates.
// Omit the photograph until the client supplies one for that project.
const cards = [
  ["/", "London & the South East", "Commercial &|heritage decoration", "haymarket/haymarket-illuminated.jpg"],
  ["/about-us", "About us", "Family run|since 2000", "haymarket/capital-gilding-team.jpg"],
  ["/services", "Our services", "Decoration &|restoration", "gilded-lion.jpg"],
  ["/portfolio", "Our portfolio", "Selected|projects", "stornoway-pediment.jpg"],
  ["/gallery", "Project gallery", "Details of|our work", "haymarket/capital-gilded-detail.webp"],
  ["/news", "Company news", "Our team &|community", "news/team-engagement-day.webp"],
  ["/contact-us", "Contact us", "Discuss your|project", "grosvenor-place.jpg"],
  ["/privacy", "Legal & privacy", "Privacy & cookies"],
  ["/services/painting-decorating", "Specialist services", "Painting &|decorating", "haymarket/haymarket-elevation.jpg"],
  ["/services/windows", "Timber windows", "Restoration &|replacement", "haymarket/window-after.jpg"],
  ["/services/timber-repairs", "Specialist services", "Timber repairs", "st-bartholomews/workshop.jpg"],
  ["/services/carpentry-joinery", "Specialist services", "Carpentry &|joinery", "stornoway-door.jpg"],
  ["/services/heritage-conservation", "Specialist services", "Heritage &|conservation", "cocoa-rooms/tile-repaired.webp"],
  ["/services/specialist-finishes", "Our services", "Specialist|finishes", "haymarket/coat-of-arms-gilding.webp"],
  ["/portfolio/theatre-royal-haymarket", "West End · London", "Theatre Royal|Haymarket", "haymarket/coat-of-arms-finished.webp"],
  ["/portfolio/cocoa-rooms", "London Museum", "The Cocoa|Rooms", "cocoa-rooms/furnished-interior.webp"],
  ["/portfolio/stornoway-house", "St James’s · London", "Stornoway|House", "stornoway-house.jpg"],
  ["/portfolio/st-bartholomews-hospital", "North Wing · London", "St Bartholomew’s|Hospital", "st-bartholomews/north-wing.jpg"],
  ["/portfolio/no-1-palace-street", "Westminster · London", "No. 1 Palace Street", "palace-street/buckingham-gate.webp"],
  ["/portfolio/royal-opera-arcade", "New Zealand House · London", "Royal Opera Arcade"],
];

const root = resolve(import.meta.dirname, "..");
const asset = async (path) => {
  const mime = { jpg: "jpeg", webp: "webp", svg: "svg+xml" }[path.split(".").pop()];
  const bytes = await readFile(resolve(root, "public/img", path));
  return "data:image/" + mime + ";base64," + bytes.toString("base64");
};
const logo = await asset("brand/primary-logo.svg");
const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
const onlyRoutes = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",").filter(Boolean)) : null;
const manifestPath = resolve(root, "src/lib/social-images.json");
const existingManifest = onlyRoutes ? JSON.parse(await readFile(manifestPath, "utf8")) : {};

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Montserrat:wght@600&display=swap">
    <style>
      * { box-sizing: border-box }
      body { margin: 0; background: #f6f0e4; color: #24463a; display: flex; height: 630px }
      main { flex: none; width: 570px; grid-template-columns: minmax(0, 1fr); text-align: center; display: grid; grid-template-rows: 315px 1fr; place-items: center }
      #logo { width: 392px; margin-top: 40px }
      #photo { width: 630px; height: 630px; object-fit: cover; border-left: 3px solid #a8812e }
      section { min-width: 0; align-self: start; width: 100%; padding: 14px 40px 0 }
      small { display: flex; align-items: center; justify-content: center; gap: 20px; text-transform: uppercase;
        font: 600 18px/1.3 Montserrat; letter-spacing: 2.8px; color: #7d5d19 }
      small::before, small::after { content: ""; height: 2px; width: 44px; background: #a8812e }
      h1 { margin: 30px 0 0; font: 600 55px/1.1 Cinzel; white-space: pre }
      .type main { width: 100%; grid-template-rows: 340px 1fr }
      .type #logo { margin: 0; width: 460px }
      .type section { background: #24463a; color: #f6f0e4; border-top: 3px solid #a8812e; height: 100%; padding-top: 68px }
      .type small { color: #e6c576; font-size: 21px }
      .type h1 { font-size: 72px }
    </style>
    <main><img id="logo" src="${logo}"><section><small></small><h1></h1></section></main>
    <img id="photo" hidden>
  `);
  const manifest = {};
  await mkdir(resolve(root, "public/share"), { recursive: true });
  for (const [route, label, title, photo] of cards) {
    if (onlyRoutes && !onlyRoutes.has(route)) {
      if (existingManifest[route]) manifest[route] = existingManifest[route];
      continue;
    }
    await page.evaluate(async ({ label, title, src }) => {
      const image = document.querySelector("#photo");
      document.body.classList.toggle("type", !src);
      image.hidden = !src;
      if (src) image.src = src;
      const heading = document.querySelector("h1");
      heading.textContent = title.replaceAll("|", "\n");
      heading.style.fontSize = "";
      document.querySelector("small").textContent = label;
      for (const family of ["Cinzel", "Montserrat"]) {
        if (!(await document.fonts.load("600 20px " + family)).length) throw Error("Missing " + family);
      }
      await Promise.all([...document.images].filter(i => !i.hidden).map(i => i.decode()));
      let size = parseInt(getComputedStyle(heading).fontSize);
      while (heading.scrollWidth > heading.clientWidth && size > 34) heading.style.fontSize = --size + "px";
      if (document.body.scrollWidth > 1200 || heading.scrollWidth > heading.clientWidth || heading.getBoundingClientRect().bottom > 590)
        throw Error("Title does not fit: " + title);
    }, { label, title, src: photo && await asset(photo) });
    const path = route === "/" ? "/og-image.jpg" : "/share/" + route.slice(1).replace("/", "-") + ".jpg";
    const bytes = await page.screenshot({ type: "jpeg", quality: 91 });
    const version = createHash("sha256").update(bytes).digest("hex").slice(0, 10);
    manifest[route] = { url: path + "?v=" + version, alt: "Hugh Anthony Interiors — " + title.replaceAll("|", " ") + " · " + label };
    await writeFile(resolve(root, "public" + path), bytes);
  }
  await writeFile(resolve(root, "src/lib/social-images.json"), JSON.stringify(manifest, null, 2) + "\n");
} finally {
  await browser.close();
}
