#!/usr/bin/env node
/**
 * Generate responsive WebP variants for static photographs in public/img/ and
 * 2x-sized WebP versions of the raster accreditation logos, writing dimensions
 * and srcset data to src/lib/static-image-manifest.json.
 *
 * Original files in public/img/ are preserved at native width without re-encoding
 * when already web-sized (<= 550 KB) to avoid multi-generation compression loss.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const IMG_DIR = path.join(ROOT, "public", "img");
const OPT_DIR = path.join(IMG_DIR, "_opt");
const MANIFEST_PATH = path.join(ROOT, "src", "lib", "static-image-manifest.json");

const PHOTO_WIDTHS = [400, 640, 960, 1280, 1600];
const PHOTO_QUALITY = 85;
const PASSTHROUGH_MAX_BYTES = 550 * 1024;
const LOGO_MAX_WIDTH = 320;
const LOGO_MAX_HEIGHT = 160;
const SKIP_DIRS = new Set(["_opt", "brand"]);

fs.rmSync(OPT_DIR, { recursive: true, force: true });
fs.mkdirSync(OPT_DIR, { recursive: true });

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function svgDimensions(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const vb = raw.match(/viewBox=["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
  if (vb) return { width: Math.round(Number(vb[1])), height: Math.round(Number(vb[2])) };
  const w = raw.match(/\bwidth=["']([\d.]+)/i);
  const h = raw.match(/\bheight=["']([\d.]+)/i);
  if (w && h) return { width: Math.round(Number(w[1])), height: Math.round(Number(h[1])) };
  return { width: 200, height: 100 };
}

const files = walk(IMG_DIR).sort();
const manifest = {};
let origTotal = 0;
let optTotal = 0;

for (const file of files) {
  const rel = path.relative(IMG_DIR, file).split(path.sep).join("/");
  const publicPath = `/img/${rel}`;
  const ext = path.extname(rel).toLowerCase();

  if (rel.startsWith("clients/")) {
    if (ext === ".svg") {
      const { width, height } = svgDimensions(file);
      manifest[publicPath] = { width, height, src: publicPath };
    } else if (ext === ".png" || ext === ".jpg" || ext === ".jpeg" || ext === ".webp") {
      // Preserve supplied client artwork untouched; record native dimensions to prevent CLS.
      const meta = await sharp(file).metadata();
      manifest[publicPath] = {
        width: meta.width ?? 320,
        height: meta.height ?? 160,
        src: publicPath,
      };
    }
    continue;
  }

  if (rel.startsWith("logos/")) {
    if (ext === ".svg") {
      const { width, height } = svgDimensions(file);
      manifest[publicPath] = { width, height, src: publicPath };
      continue;
    }
    if (ext === ".png" || ext === ".jpg" || ext === ".jpeg" || ext === ".webp") {
      const baseName = rel.replace(/\.[^.]+$/, "");
      const outRel = `${baseName}.webp`;
      const outFull = path.join(OPT_DIR, outRel);
      fs.mkdirSync(path.dirname(outFull), { recursive: true });
      const info = await sharp(file)
        .resize({ width: LOGO_MAX_WIDTH, height: LOGO_MAX_HEIGHT, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 86, alphaQuality: 92, effort: 5 })
        .toFile(outFull);
      const origSize = fs.statSync(file).size;
      origTotal += origSize;
      optTotal += info.size;
      manifest[publicPath] = {
        width: info.width,
        height: info.height,
        src: `/img/_opt/${outRel}`,
      };
    }
    continue;
  }

  if (ext !== ".jpg" && ext !== ".jpeg" && ext !== ".webp" && ext !== ".png") continue;

  const meta = await sharp(file).metadata();
  const width = meta.width ?? 1200;
  const height = meta.height ?? 900;
  const baseName = rel.replace(/\.[^.]+$/, "");
  const targetWidths = [...PHOTO_WIDTHS.filter((w) => w < width), Math.min(width, 1600)];
  const uniqueWidths = [...new Set(targetWidths)].sort((a, b) => a - b);

  const srcsetParts = [];
  let fallbackSrc = publicPath;
  const origSize = fs.statSync(file).size;
  origTotal += origSize;

  for (const w of uniqueWidths) {
    if (w === width && origSize <= PASSTHROUGH_MAX_BYTES) {
      srcsetParts.push(`${publicPath} ${width}w`);
      fallbackSrc = publicPath;
      if (w === uniqueWidths[uniqueWidths.length - 1]) optTotal += origSize;
      continue;
    }
    const outRel = `${baseName}-${w}w.webp`;
    const outFull = path.join(OPT_DIR, outRel);
    fs.mkdirSync(path.dirname(outFull), { recursive: true });
    const info = await sharp(file)
      .rotate()
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: PHOTO_QUALITY, effort: 5 })
      .toFile(outFull);
    const url = `/img/_opt/${outRel}`;
    srcsetParts.push(`${url} ${info.width}w`);
    fallbackSrc = url;
    if (w === uniqueWidths[uniqueWidths.length - 1]) optTotal += info.size;
  }

  manifest[publicPath] = {
    width,
    height,
    src: fallbackSrc,
    srcset: srcsetParts.join(", "),
  };
}

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, "\t") + "\n");
console.log(`Generated manifest for ${Object.keys(manifest).length} images at ${path.relative(ROOT, MANIFEST_PATH)}`);
console.log(`Largest-variant total: ${(optTotal / 1024).toFixed(0)}KB (vs ${(origTotal / 1024).toFixed(0)}KB originals)`);
