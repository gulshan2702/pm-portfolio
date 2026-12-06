/**
 * Content types and pure helpers. No Node APIs here, so client components can import this
 * file safely. File reading lives in content.ts, which re-exports everything below.
 */

export const CONTENT_TYPES = ["case-study", "teardown", "ux", "note"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const TYPE_SINGULAR: Record<ContentType, string> = {
  "case-study": "Case study",
  teardown: "Teardown",
  ux: "UI/UX",
  note: "Note",
};

export interface Metric {
  label: string;
  value: string;
}

export interface ContentMeta {
  title: string;
  slug: string;
  type: ContentType;
  summary: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  metrics: Metric[];
  cover?: string;
}

export interface ContentItem extends ContentMeta {
  body: string;
}

export function hrefFor(item: Pick<ContentItem, "type" | "slug">): string {
  return item.type === "note" ? `/notes/${item.slug}` : `/work/${item.slug}`;
}

export function getBySlug(items: ContentItem[], slug: string): ContentItem | undefined {
  return items.find((i) => i.slug === slug);
}

export function getRelated(items: ContentItem[], current: ContentItem, max = 4): ContentItem[] {
  const mine = new Set(current.tags);
  return items
    .filter((i) => i.slug !== current.slug)
    .map((i) => ({ item: i, shared: i.tags.filter((t) => mine.has(t)).length }))
    .filter((x) => x.shared > 0)
    .sort((a, b) => b.shared - a.shared || (a.item.date < b.item.date ? 1 : -1))
    .slice(0, max)
    .map((x) => x.item);
}

export function getFeatured(items: ContentItem[], max = 6): ContentItem[] {
  return items
    .filter((i) => i.featured)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, max);
}

export function filterContent<T extends { type: ContentType; tags: string[] }>(
  items: T[],
  f: { type?: ContentType; tag?: string },
): T[] {
  return items.filter((i) => (!f.type || i.type === f.type) && (!f.tag || i.tags.includes(f.tag)));
}

export function allTags(items: { tags: string[] }[]): string[] {
  return [...new Set(items.flatMap((i) => i.tags))].sort();
}
