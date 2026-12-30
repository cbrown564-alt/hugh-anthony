import { readFileSync, writeFileSync } from "node:fs";
const file = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(file(p), "utf8");
const logo =
  "data:image/svg+xml;base64," +
  readFileSync(file("../../public/img/brand/primary-logo.svg")).toString("base64");
// The site's own stylesheet comes first, so each idea is seen in its real setting.
const html = read("template.html")
  .replace("/* site */", () => read("../../public/site.css"))
  .replace("/* style */", () => read("ideas.css"))
  .replace("/* script */", () => read("ideas.js"))
  .replaceAll("{{logo}}", () => logo);
writeFileSync(file("Footers-and-404.html"), html);
console.log("docs/studies-4/Footers-and-404.html");
