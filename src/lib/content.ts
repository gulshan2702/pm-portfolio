import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

export const CONTENT_TYPES = ["case-study", "teardown", "ux", "note"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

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

function fail(filename: string, problem: string): never {
  throw new Error(`${filename}: ${problem}`);
}

function requiredString(data: Record<string, unknown>, key: string, filename: string): string {
  const value = data[key];
  if (typeof value !== "string" || value.trim() === "") {
    fail(filename, `missing required field "${key}"`);
  }
  return value.trim();
}

function toIsoDate(value: unknown, filename: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }
  return fail(filename, 'missing or invalid required field "date" (use YYYY-MM-DD)');
}

export function parseContentFile(raw: string, filename: string): ContentItem {
  const { data, content } = matter(raw);

  const title = requiredString(data, "title", filename);
  const slug = requiredString(data, "slug", filename);
  const summary = requiredString(data, "summary", filename);
  const type = requiredString(data, "type", filename);
  if (!(CONTENT_TYPES as readonly string[]).includes(type)) {
    fail(filename, `invalid "type" "${type}"; use one of ${CONTENT_TYPES.join(", ")}`);
  }
  if (!/^[a-z0-9-]+$/.test(slug)) {
    fail(filename, `invalid "slug" "${slug}"; use lowercase letters, numbers and hyphens`);
  }

  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const metrics: Metric[] = Array.isArray(data.metrics)
    ? data.metrics.map((m: Record<string, unknown>) => ({
        label: String(m?.label ?? ""),
        value: String(m?.value ?? ""),
      }))
    : [];

  return {
    title,
    slug,
    type: type as ContentType,
    summary,
    date: toIsoDate(data.date, filename),
    tags,
    featured: data.featured === true,
    published: data.published === true,
    metrics,
    cover: typeof data.cover === "string" ? data.cover : undefined,
    body: content,
  };
}

export interface LoadOptions {
  includeDrafts?: boolean;
}

export function loadAll(dir?: string, opts: LoadOptions = {}): ContentItem[] {
  const contentDir = dir ?? path.join(process.cwd(), "content");
  const includeDrafts = opts.includeDrafts ?? process.env.NODE_ENV !== "production";

  if (!fs.existsSync(contentDir)) return [];

  const files = fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith(".mdx"))
    .sort();

  const seen = new Map<string, string>();
  const items: ContentItem[] = [];

  for (const file of files) {
    const item = parseContentFile(fs.readFileSync(path.join(contentDir, file), "utf8"), file);
    const earlier = seen.get(item.slug);
    if (earlier) {
      throw new Error(`Duplicate slug "${item.slug}" in ${earlier} and ${file}`);
    }
    seen.set(item.slug, file);
    if (item.published || includeDrafts) items.push(item);
  }

  return items.sort((a, b) => (a.date === b.date ? a.slug.localeCompare(b.slug) : a.date < b.date ? 1 : -1));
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
