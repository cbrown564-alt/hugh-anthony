export const CANONICAL_ORIGIN = "https://www.hughanthony.co.uk";

const PRODUCTION_HOSTS = new Set([
  "hughanthony.co.uk",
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
