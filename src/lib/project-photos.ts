import wing from "../data/fallbacks/north-wing.json";
import arcade from "../data/fallbacks/arcade.json";
import type { Project } from "../../emdash-env";

// Supply the approved story with neutral captions until the legacy record is populated.
// Respect a deliberately cleared path, an empty list and any Media Library replacement.
export function withProjectPhotos<T extends { id: string; data: Project }>(entry: T): T {
  if (!entry.data.has_case_study) return entry;
  const data = { ...entry.data };
  const isArcade = entry.id === "royal-opera-arcade";
  const photos = data.gallery;
  // Match the complete original sequence, including accessible names and order.
  // Once the record changes, editors control the selection without any additions.
  if (!isArcade) {
    if (entry.id !== "st-bartholomews-hospital" || !photos ||
        data.featured_image?.id || data.fallback_image_path != null ||
        photos.length !== wing.legacy.length ||
        !photos.every((photo, i) => (photo.image?.alt || photo.alt) === wing.legacy[i])) return entry;
    data.gallery = [...photos.slice(0, 6), wing.detail, ...photos.slice(6)];
  } else if (photos == null) data.gallery = arcade.gallery;
  const cover = isArcade ? arcade : wing;
  if (!data.featured_image?.id && data.fallback_image_path == null) {
    data.fallback_image_path = cover.fallback_image_path;
    data.image_alt ??= cover.image_alt;
    data.cover_caption ??= cover.cover_caption;
  }
  return { ...entry, data };
}
