import { readFileSync, writeFileSync } from "node:fs";
import { best, projects, stories } from "./photos.mjs";
const file = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(file(p), "utf8");
const manifest = JSON.parse(read("../../src/lib/static-image-manifest.json"));
const type = { svg: "svg+xml", jpg: "jpeg", png: "png", webp: "webp" };
const embed = (p) => `data:image/${type[p.split(".").pop()]};base64,${readFileSync(file("../../public" + p)).toString("base64")}`;
// The largest ready-made size up to 960px keeps the file portable.
const pick = (m) => m.srcset.split(", ").map((s) => s.split(" ")).filter(([, w]) => parseInt(w) <= 960).pop()?.[0] ?? m.src;
const used = new Map();
const figure = ([src, label, alt]) => {
  const m = manifest["/img/" + src];
  if (!m) throw new Error("No such image: " + src);
  const id = [...used.keys()].indexOf(src) + 1 || used.set(src, embed(pick(m))).size;
  return { m, a: m.width / m.height, html: `<figure style="--a:${(m.width / m.height).toFixed(4)}"><img data-p="${id}" width="${m.width}" height="${m.height}" alt="${alt}"><figcaption>${label}</figcaption></figure>` };
};
// A line shares one height. It never grows past the smallest original, so nothing is enlarged.
const line = (frames, h, gap = 16) => {
  const f = frames.map(figure), top = Math.min(h, ...f.map((x) => x.m.height));
  const sum = f.reduce((n, x) => n + x.a, 0);
  return `<div class="line" style="--max:${Math.round(sum * top + gap * (f.length - 1))}px;--widest:${Math.max(...f.map((x) => x.a)).toFixed(4)}">${f.map((x) => x.html).join("")}</div>`;
};
const count = (g) => new Set(g.flatMap((x) => x.frames.map((f) => f[0]))).size;
const storyRows = stories.map((s) => {
  const wide = s.lines === 2, half = Math.ceil(s.frames.length / 2);
  const lines = wide ? [s.frames.slice(0, half), s.frames.slice(half)] : [s.frames];
  return `<article class="story${wide ? " wide" : ""}" data-trade="${s.trade}"><div class="tell"><h2>${s.title}</h2>${s.place ? `<b>${s.place}</b>` : ""}<p>${s.text}</p><a class="more" href="#">${s.place ? "Read case study" : "View portfolio"} →</a></div><div class="shots">${lines.map((l) => line(l, 330)).join("")}</div></article>`;
}).join("");
const bestRows = best.map((r) => line(r.frames, r.h)).join("");
const projectRows = projects.map((p) => `<article class="project"><header><h2>${p.title}</h2><a class="more" href="#">Read case study →</a></header><div class="spread">${line(p.frames.slice(0, 2), 480)}${line(p.frames.slice(2), 340)}</div></article>`).join("");
const panes = Array.from({ length: 12 }, (_, i) => {
  const x = 62 + (i % 3) * 114, y = 74 + Math.floor(i / 3) * 142 + (i > 5 ? 16 : 0);
  return `<rect class="${i === 8 ? "out" : "lit"}" style="--i:${[4, 9, 1, 7, 2, 10, 5, 0, 0, 3, 8, 6][i]}" x="${x}" y="${y}" width="106" height="134"/>`;
}).join("");
const html = read("template.html")
  .replace("/* site */", () => read("../../public/site.css"))
  .replace("/* style */", () => read("ideas.css"))
  .replace("/* script */", () => read("ideas.js"))
  .replaceAll("{{stories}}", () => storyRows).replaceAll("{{best}}", () => bestRows)
  .replaceAll("{{projects}}", () => projectRows).replaceAll("{{panes}}", () => panes)
  .replaceAll("{{nStories}}", count(stories)).replaceAll("{{nBest}}", count(best)).replaceAll("{{nProjects}}", count(projects))
  .replaceAll("{{logo}}", () => embed("/img/brand/primary-logo.svg"))
  .replace("{{photos}}", () => JSON.stringify([...used.values()]));
writeFileSync(file("Gallery-footer-and-404.html"), html);
console.log(`docs/studies-5/Gallery-footer-and-404.html ${(html.length / 1e6).toFixed(1)}MB, photos: stories ${count(stories)}, best ${count(best)}, projects ${count(projects)}`);
