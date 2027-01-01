export const CANONICAL_ORIGIN = "https://www.hughanthony.co.uk";
export const APEX_PRODUCTION_HOST = "hughanthony.co.uk";

const PRODUCTION_HOSTS = new Set([
  APEX_PRODUCTION_HOST,
  "www.hughanthony.co.uk",
]);

export function isProductionHost(hostname: string): boolean {
  return PRODUCTION_HOSTS.has(hostname.trim().toLowerCase());
}

export function getRobotsPolicy(hostname: string): string {
  return isProductionHost(hostname) ? "index, follow" : "noindex, nofollow";
}

export function getPublicOrigin(url: URL): string {
  return isProductionHost(url.hostname) ? CANONICAL_ORIGIN : url.origin;
}

export function canonicalPath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  if (pathname.endsWith("/")) return pathname;
  const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1);
  if (lastSegment.includes(".")) return pathname;
  return `${pathname}/`;
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function breadcrumbSchema(
  items: ReadonlyArray<{ name: string; path: string }>,
  origin = CANONICAL_ORIGIN,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: new URL(canonicalPath(item.path), origin).href,
    })),
  };
}
