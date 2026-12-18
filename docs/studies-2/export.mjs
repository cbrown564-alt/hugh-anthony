import { readFileSync, writeFileSync } from "node:fs";
const file = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");
function embed(path) {
  const bytes = readFileSync(file("../../public/img/" + path));
  const ext = path.split(".").pop();
  return (
    "data:image/" +
    ({ jpg: "jpeg", svg: "svg+xml" }[ext] || ext) +
    ";base64," +
    bytes.toString("base64")
  );
}
// The original study predates the regional atlas and its project IDs.
const places = JSON.parse(read("../../src/data/central.json"))
  .filter((place) => place.img)
  .map(({ id, ...place }) => place);
const photos = JSON.parse(read("../../src/data/fallbacks/gallery.json"));
for (const p of places) {
  let i = photos.findIndex((f) => f.src === "/img/" + p.img);
  if (i < 0)
    i =
      photos.push({
        src: "/img/" + p.img,
        title: p.name,
        caption: p.scope,
        alt: p.name,
      }) - 1;
  p.photo = i;
}
for (const f of photos) f.src = embed(f.src.slice(5));
const page = read("template.html")
  .replace("/* styles */", () => read("london.css"))
  .replace(
    "<!-- logo -->",
    () =>
      '<img alt="Hugh Anthony" src="' +
      embed("brand/wordmark-white.svg") +
      '">',
  )
  .replace("<!-- streets -->", () =>
    read("../../public/img/london.svg")
      .match(/<path[^>]+>/g)
      .join(""),
  )
  .replace(
    "/* data */",
    () =>
      "const places=" +
      JSON.stringify(places) +
      ",photos=" +
      JSON.stringify(photos) +
      ";",
  )
  .replace("/* script */", () => read("london.js"));
writeFileSync(file("London.html"), page);
console.log(
  places.map((d) => [d.name, d.photo]),
  photos.length,
);
