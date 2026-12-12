/**
 * Responsive image attribute helpers for static photographs and logos in public/img/.
 *
 * Variants are generated into public/img/_opt/ by `scripts/optimize_static_images.mjs`,
 * which writes dimensions and srcset lists to `static-image-manifest.json`.
 */
import manifestData from "./static-image-manifest.json";

type ManifestEntry = {
  width: number;
  height: number;
  src: string;
  srcset?: string;
};

const manifest = manifestData as Record<string, ManifestEntry>;

const LEGACY_IMAGE_ALIASES: Record<string, string> = {
  "/img/haymarket/haymarket-illuminated.webp": "/img/haymarket/haymarket-illuminated.jpg",
  "/img/haymarket/haymarket-elevation.webp": "/img/haymarket/haymarket-elevation.jpg",
  "/img/haymarket/capital-gilding-team.webp": "/img/haymarket/capital-gilding-team.jpg",
  "/img/haymarket/front-before.webp": "/img/haymarket/front-before.jpg",
  "/img/haymarket/front-after.webp": "/img/haymarket/front-after.jpg",
  "/img/haymarket/suffolk-street-elevation.webp": "/img/haymarket/suffolk-street-elevation.jpg",
  "/img/haymarket/window-before.webp": "/img/haymarket/window-before.jpg",
  "/img/haymarket/window-after.webp": "/img/haymarket/window-after.jpg",
  "/img/news/gilding-lesson.webp": "/img/news/gilding-lesson.jpg",
  "/img/cocoa-rooms/tile-damage.webp": "/img/cocoa-rooms/tile-damage.png",
  "/img/cocoa-rooms/tile-reinstatement.webp": "/img/cocoa-rooms/tile-reinstatement.png",
};

export function normalizeStaticPath(publicPath: string | null | undefined): string | null | undefined {
  if (!publicPath) return publicPath;
  return LEGACY_IMAGE_ALIASES[publicPath] ?? publicPath;
}

export const STATIC_SIZES = {
  hero: "(min-width: 1280px) 1440px, 100vw",
  ledger: "(min-width: 1280px) 580px, (min-width: 821px) 48vw, 93vw",
  leadCase: "(min-width: 1280px) 680px, (min-width: 861px) 52vw, 93vw",
  miniCase: "(min-width: 1280px) 570px, (min-width: 721px) 46vw, 93vw",
  galTile: "(min-width: 1280px) 380px, (min-width: 821px) 31vw, (min-width: 521px) 46vw, 93vw",
  default: "(min-width: 1280px) 1200px, 100vw",
} as const;

export function staticEntry(publicPath: string | null | undefined): ManifestEntry | undefined {
  const normalized = normalizeStaticPath(publicPath);
  if (!normalized) return undefined;
  return manifest[normalized];
}

export function staticSrc(publicPath: string): string {
  const normalized = normalizeStaticPath(publicPath) ?? publicPath;
  return manifest[normalized]?.src ?? normalized;
}

export function staticSrcset(publicPath: string): string | undefined {
  const normalized = normalizeStaticPath(publicPath);
  if (!normalized) return undefined;
  return manifest[normalized]?.srcset;
}
