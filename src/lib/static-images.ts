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

export const STATIC_SIZES = {
  hero: "(min-width: 1280px) 1440px, 100vw",
  ledger: "(min-width: 1280px) 580px, (min-width: 821px) 48vw, 93vw",
  leadCase: "(min-width: 1280px) 680px, (min-width: 861px) 52vw, 93vw",
  miniCase: "(min-width: 1280px) 570px, (min-width: 721px) 46vw, 93vw",
  galTile: "(min-width: 1280px) 380px, (min-width: 821px) 31vw, (min-width: 521px) 46vw, 93vw",
  default: "(min-width: 1280px) 1200px, 100vw",
} as const;

export function staticEntry(publicPath: string | null | undefined): ManifestEntry | undefined {
  if (!publicPath) return undefined;
  return manifest[publicPath];
}

export function staticSrc(publicPath: string): string {
  return manifest[publicPath]?.src ?? publicPath;
}

export function staticSrcset(publicPath: string): string | undefined {
  return manifest[publicPath]?.srcset;
}
