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
	baPair: "(min-width: 1280px) 580px, (min-width: 701px) 46vw, 93vw",
	galTile: "(min-width: 1280px) 380px, (min-width: 821px) 31vw, (min-width: 521px) 46vw, 93vw",
	srvHero: "(min-width: 1280px) 540px, (min-width: 861px) 44vw, 93vw",
	projCard: "(min-width: 1280px) 570px, (min-width: 721px) 46vw, 93vw",
	aboutPhoto: "(min-width: 1280px) 580px, (min-width: 861px) 46vw, 93vw",
} as const;

export function staticImg(
	publicPath: string,
	sizes: string,
	options: { priority?: boolean; eager?: boolean } = {},
) {
	const entry = manifest[publicPath];
	const priority = Boolean(options.priority);
	const eager = priority || Boolean(options.eager);
	return {
		src: entry?.src ?? publicPath,
		srcset: entry?.srcset,
		sizes: entry?.srcset ? sizes : undefined,
		width: entry?.width,
		height: entry?.height,
		loading: (eager ? "eager" : "lazy") as "eager" | "lazy",
		decoding: (priority ? "sync" : "async") as "sync" | "async",
		fetchpriority: (priority ? "high" : undefined) as "high" | undefined,
	};
}

export function staticSrcset(publicPath: string): string | undefined {
	return manifest[publicPath]?.srcset;
}

export function staticSrc(publicPath: string): string {
	return manifest[publicPath]?.src ?? publicPath;
}

export function staticLogo(publicPath: string) {
	const entry = manifest[publicPath];
	return {
		src: entry?.src ?? publicPath,
		width: entry?.width,
		height: entry?.height,
		loading: "lazy" as const,
		decoding: "async" as const,
	};
}
