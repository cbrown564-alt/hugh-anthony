import gallery from "../data/fallbacks/gallery.json";
import type { Project, Page } from "../../emdash-env";

type Media = { id: string; width?: number; height?: number; alt?: string };
type Row = { group?: string; image?: Media | null; path?: string | null; title?: string; alt?: string | null; caption?: string | null; href?: string };
type Photo = { src: string; title: string; alt: string; caption: string; href: string; width: number; height: number; focus?: string; image?: Media | null };
type Group = { id: string; name: string; href: string; photos: Photo[] };
export type PageCopy = Page & {
  gallery_items?: Row[];
  footer_intro?: string; footer_office?: string; footer_hours?: string;
  community_title?: string; community_copy?: string; community_quote?: string; community_credit?: string;
};
export type ProjectCopy = Project & { show_gallery?: boolean; map_x?: number; map_y?: number };

const localPhoto = (path?: string | null) =>
  path && /^\/img\/[a-zA-Z0-9_./-]+$/.test(path) && !path.includes("..") ? path : "";
const detailLink = (href?: string) =>
  href && /^\/(portfolio|services)\/[a-z0-9/#-]*$/.test(href) ? href : "/portfolio/";

export function galleryGroups(rows: Row[] | undefined, projects: { id: string; data: ProjectCopy }[]): Group[] {
  const groups = new Map<string, Group>();
  const originals = new Map<string, Photo>(gallery.flatMap(g => g.photos.map(p => [p.src, p] as const)));
  function add(row: Row) {
    const src = row.image?.id ? "/_emdash/api/media/file/" + encodeURIComponent(row.image.id) : localPhoto(row.path);
    if (!src) return;
    const original = originals.get(src);
    const name = row.group?.trim() || "More work";
    const href = detailLink(row.href);
    const group = groups.get(name) ?? {
      id: gallery.find(g => g.name === name)?.id ?? "gallery-group-" + groups.size,
      name, href, photos: [] as Photo[],
    };
    if (group.href !== href) group.href = "/portfolio/";
    group.photos.push({
      src, image: row.image, title: row.title || row.caption || name, caption: row.caption || "",
      alt: row.alt || row.image?.alt || row.title || name, href, focus: original?.focus,
      width: row.image?.width || original?.width || 960, height: row.image?.height || original?.height || 720,
    });
    groups.set(name, group);
  }
  // An explicit empty list is an editorial decision. Older databases have no list.
  if (Array.isArray(rows)) rows.forEach(add);
  else for (const g of gallery) for (const photo of g.photos) add({ ...photo, path: photo.src, group: g.name });
  for (const { id, data } of projects) {
    if (!data.has_case_study || !data.show_gallery || !data.gallery?.length) continue;
    const href = "/portfolio/" + id + "/";
    const existing = [...groups.values()].find(g => g.href === href);
    if (existing) groups.delete(existing.name);
    for (const photo of data.gallery) add({ ...photo, group: data.title, title: photo.caption || data.title, href });
  }
  return [...groups.values()];
}
