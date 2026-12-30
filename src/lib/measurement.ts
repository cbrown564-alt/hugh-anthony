import { isProductionHost } from "./seo";

// Supply the public GA4 stream ID at build time only after the client approves measurement.
export function measurementId(host: string, configured = import.meta.env.PUBLIC_GA_MEASUREMENT_ID) {
  return isProductionHost(host) && /^G-[A-Z0-9]{6,16}$/.test(configured ?? "") ? configured : "";
}
