import { readFileSync, writeFileSync } from "node:fs";
const file = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(file(p), "utf8");
const embed = (p) =>
  "data:image/" +
  ({ jpg: "jpeg", svg: "svg+xml" }[p.split(".").pop()] || p.split(".").pop()) +
  ";base64," +
  readFileSync(file("../../public/img/" + p)).toString("base64");
const photos = JSON.parse(read("../../src/data/fallbacks/gallery.json"));
photos.push({
  src: "/img/stornoway-pediment.jpg",
  title: "Stornoway House",
  alt: "Repainted pediment and cornice against a blue sky",
  caption: "Pediment and cornices redecorated",
});
const script = read("motion.js");
const data = {};
for (const p of photos) {
  const key = p.src.split("/").pop().split(".")[0];
  if (script.includes('"' + key + '"'))
    data[key] = { ...p, src: embed(p.src.slice(5)) };
}
const html = read("template.html")
  .replace("/* style */", () => read("finishes.css"))
  .replace(
    "<!-- mark -->",
    () =>
      '<img alt="Hugh Anthony" src="' +
      embed("brand/wordmark-green.svg") +
      '">',
  )
  .replace("/* data */", () => "const photos=" + JSON.stringify(data) + ";")
  .replace("/* script */", () => read("motion.js"));
writeFileSync(file("Finishes.html"), html);
console.log(Object.keys(data));
