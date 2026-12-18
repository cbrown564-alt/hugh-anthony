import { readFileSync, writeFileSync } from "node:fs";

const file = (path) => new URL(path, import.meta.url);
const read = (path) => readFileSync(file(path), "utf8");
const types = { jpg: "jpeg", webp: "webp", png: "png", svg: "svg+xml" };
function embed(path) {
  const type = types[path.split(".").pop()];
  const bytes = readFileSync(file("../../public/img/" + path));
  return "data:image/" + type + ";base64," + bytes.toString("base64");
}

const js = read("studies.js").replace(
  /"(haymarket|cocoa-rooms)\/[^"]+\.(jpg|webp|png)"/g,
  (match) => JSON.stringify(embed(JSON.parse(match))),
);
const page = read("index.html")
  .replace(
    /src="\.\.\/\.\.\/public\/img\/([^"]+)"/g,
    (_, path) => 'src="' + embed(path) + '"',
  )
  .replace(
    '<link rel="stylesheet" href="studies.css" />',
    () => "<style>" + read("studies.css") + "</style>",
  )
  .replace(
    '<script src="studies.js"></script>',
    () => "<script>" + js + "</script>",
  );
writeFileSync(file("Hugh-Anthony.html"), page);
