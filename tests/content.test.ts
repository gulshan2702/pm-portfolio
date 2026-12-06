import { describe, expect, it } from "vitest";
import path from "node:path";
import { allTags, filterContent, getFeatured, getRelated, hrefFor, loadAll, parseContentFile, type ContentItem } from "../src/lib/content";

const okDir = path.join(__dirname, "fixtures/content/ok");
const dupDir = path.join(__dirname, "fixtures/content/dup");

const valid = `---
title: "T"
slug: t
type: note
summary: "S"
date: 2026-01-01
published: true
---
Body`;

describe("parseContentFile", () => {
  it('throws naming the file and "title" when title is missing', () => {
    const raw = valid.replace('title: "T"\n', "");
    expect(() => parseContentFile(raw, "broken.mdx")).toThrowError(/broken\.mdx.*title|title.*broken\.mdx/);
  });

  it("throws naming the file when type is not a known content type", () => {
    const raw = valid.replace("type: note", "type: podcast");
    expect(() => parseContentFile(raw, "odd.mdx")).toThrowError(/odd\.mdx.*type|type.*odd\.mdx/);
  });

  it("defaults tags and metrics to empty arrays and featured to false", () => {
    const item = parseContentFile(valid, "ok.mdx");
    expect(item.tags).toEqual([]);
    expect(item.metrics).toEqual([]);
    expect(item.featured).toBe(false);
    expect(item.date).toBe("2026-01-01");
    expect(item.body.trim()).toBe("Body");
  });
});

describe("loadAll", () => {
  it("throws when two files share a slug and the message names both", () => {
    expect(() => loadAll(dupDir, { includeDrafts: true })).toThrowError(/a\.mdx/);
    expect(() => loadAll(dupDir, { includeDrafts: true })).toThrowError(/b\.mdx/);
  });

  it("excludes published:false when includeDrafts is false", () => {
    const slugs = loadAll(okDir, { includeDrafts: false }).map((i) => i.slug);
    expect(slugs).not.toContain("a-draft");
  });

  it("includes published:false when includeDrafts is true", () => {
    const slugs = loadAll(okDir, { includeDrafts: true }).map((i) => i.slug);
    expect(slugs).toContain("a-draft");
  });

  it("sorts newest first", () => {
    const slugs = loadAll(okDir, { includeDrafts: true }).map((i) => i.slug);
    expect(slugs).toEqual(["a-draft", "newer", "older"]);
  });

  it("returns an empty list for a folder that does not exist", () => {
    expect(loadAll(path.join(__dirname, "fixtures/nope"), { includeDrafts: true })).toEqual([]);
  });
});

describe("getRelated", () => {
  const make = (slug: string, tags: string[], date: string): ContentItem => ({
    title: slug,
    slug,
    type: "note",
    summary: "",
    date,
    tags,
    featured: false,
    published: true,
    metrics: [],
    body: "",
  });
  const current = make("current", ["a", "b", "c"], "2026-01-01");
  const items = [
    current,
    make("one-shared", ["a"], "2026-02-01"),
    make("two-shared", ["a", "b"], "2025-01-01"),
    make("none", ["z"], "2026-03-01"),
  ];

  it("ranks by shared tags, excludes the current item and items sharing nothing", () => {
    expect(getRelated(items, current).map((i) => i.slug)).toEqual(["two-shared", "one-shared"]);
  });

  it("caps the result at max", () => {
    expect(getRelated(items, current, 1)).toHaveLength(1);
  });
});

describe("hrefFor", () => {
  it("routes notes to /notes and every other type to /work", () => {
    expect(hrefFor({ type: "note", slug: "a" })).toBe("/notes/a");
    expect(hrefFor({ type: "case-study", slug: "b" })).toBe("/work/b");
    expect(hrefFor({ type: "teardown", slug: "c" })).toBe("/work/c");
    expect(hrefFor({ type: "ux", slug: "d" })).toBe("/work/d");
  });
});

describe("filterContent and allTags", () => {
  const card = (slug: string, type: ContentItem["type"], tags: string[]) => ({ slug, type, tags });
  const items = [
    card("a", "case-study", ["metrics", "prioritisation"]),
    card("b", "teardown", ["metrics", "ux"]),
    card("c", "case-study", ["ux"]),
  ];

  it("filterContent by type returns only that type", () => {
    expect(filterContent(items, { type: "case-study" }).map((i) => i.slug)).toEqual(["a", "c"]);
  });

  it("filterContent by tag returns only items with that tag", () => {
    expect(filterContent(items, { tag: "ux" }).map((i) => i.slug)).toEqual(["b", "c"]);
  });

  it("filterContent with both applies both", () => {
    expect(filterContent(items, { type: "case-study", tag: "ux" }).map((i) => i.slug)).toEqual(["c"]);
  });

  it("filterContent with no filters returns everything", () => {
    expect(filterContent(items, {})).toHaveLength(3);
  });

  it("filterContent on an empty list returns []", () => {
    expect(filterContent([], { type: "note", tag: "x" })).toEqual([]);
  });

  it("allTags returns sorted unique tags", () => {
    expect(allTags(items)).toEqual(["metrics", "prioritisation", "ux"]);
  });

  it("allTags of an empty list is []", () => {
    expect(allTags([])).toEqual([]);
  });
});

describe("getFeatured", () => {
  const piece = (slug: string, featured: boolean, date: string): ContentItem => ({
    title: slug,
    slug,
    type: "case-study",
    summary: "",
    date,
    tags: [],
    featured,
    published: true,
    metrics: [],
    body: "",
  });

  it("returns only featured items, newest first", () => {
    const items = [piece("old", true, "2025-01-01"), piece("plain", false, "2026-05-01"), piece("new", true, "2026-02-01")];
    expect(getFeatured(items).map((i) => i.slug)).toEqual(["new", "old"]);
  });

  it("caps at max", () => {
    const items = [1, 2, 3, 4].map((n) => piece(`p${n}`, true, `2026-0${n}-01`));
    expect(getFeatured(items, 2)).toHaveLength(2);
  });

  it("defaults to a cap of 6", () => {
    const items = Array.from({ length: 9 }, (_, n) => piece(`p${n}`, true, `2026-01-0${n + 1}`));
    expect(getFeatured(items)).toHaveLength(6);
  });

  it("returns [] when nothing is featured", () => {
    expect(getFeatured([piece("a", false, "2026-01-01")])).toEqual([]);
  });
});
