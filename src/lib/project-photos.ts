import arcade from "../data/fallbacks/arcade.json";
import type { Project } from "../../emdash-env";

// Supply the approved story with neutral captions until the legacy record is populated.
// Respect a deliberately cleared path, an empty list and any Media Library replacement.
export function withProjectPhotos<T extends { id: string; data: Project }>(entry: T): T {
  if (entry.id !== "royal-opera-arcade" || !entry.data.has_case_study) return entry;
  const data = { ...entry.data };
  if (!data.featured_image?.id && data.fallback_image_path == null) {
    data.fallback_image_path = arcade.fallback_image_path;
    data.image_alt ??= arcade.image_alt;
    data.cover_caption ??= arcade.cover_caption;
  }
  if (data.gallery == null) data.gallery = arcade.gallery;
  return { ...entry, data };
}
