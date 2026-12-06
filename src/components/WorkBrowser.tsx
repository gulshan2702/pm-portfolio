"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  allTags,
  filterContent,
  hrefFor,
  type ContentItem,
  type ContentType,
} from "@/lib/content-utils";

export type WorkCard = Pick<ContentItem, "slug" | "title" | "type" | "summary" | "date" | "tags">;

const TYPE_LABEL: Record<ContentType, string> = {
  "case-study": "Case studies",
  teardown: "Teardowns",
  ux: "UI/UX",
  note: "Notes",
};

const TYPE_SINGULAR: Record<ContentType, string> = {
  "case-study": "Case study",
  teardown: "Teardown",
  ux: "UI/UX",
  note: "Note",
};

const chip = (on: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${
    on ? "border-ink bg-ink text-white" : "border-line bg-paper hover:border-ink"
  }`;

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function WorkBrowser({ items }: { items: WorkCard[] }) {
  const [type, setType] = useState<ContentType | undefined>();
  const [tag, setTag] = useState<string | undefined>();

  const types = useMemo(() => [...new Set(items.map((i) => i.type))], [items]);
  const tags = useMemo(() => allTags(items), [items]);
  const shown = useMemo(() => filterContent(items, { type, tag }), [items, type, tag]);

  if (items.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-paper p-6 text-ink-soft">
        No work is published yet. Case studies, teardowns and UI/UX pieces land here as soon as
        they are ready. In the meantime,{" "}
        <Link href="/playground" className="font-semibold text-blue underline">
          try the RICE playground
        </Link>
        .
      </p>
    );
  }

  return (
    <div>
      <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
        <button type="button" className={chip(!type)} aria-pressed={!type} onClick={() => setType(undefined)}>
          All
        </button>
        {types.map((t) => (
          <button
            key={t}
            type="button"
            className={chip(type === t)}
            aria-pressed={type === t}
            onClick={() => setType(type === t ? undefined : t)}
          >
            {TYPE_LABEL[t]}
          </button>
        ))}
      </div>

      {tags.length > 0 && (
        <div role="group" aria-label="Filter by skill" className="mt-2 flex flex-wrap gap-2">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              className={chip(tag === t)}
              aria-pressed={tag === t}
              onClick={() => setTag(tag === t ? undefined : t)}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      <p role="status" className="mt-5 text-sm text-ink-soft">
        {shown.length === 1 ? "1 piece" : `${shown.length} pieces`}
      </p>

      {shown.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-line bg-paper p-6">
          <p className="font-semibold">Nothing matches those filters yet.</p>
          <button
            type="button"
            className="mt-2 inline-flex min-h-11 items-center font-semibold text-blue underline"
            onClick={() => {
              setType(undefined);
              setTag(undefined);
            }}
          >
            Clear filters and see all work
          </button>
        </div>
      ) : (
        <ul className="mt-3 grid gap-4 md:grid-cols-2">
          {shown.map((item) => (
            <li key={item.slug}>
              <Link
                href={hrefFor(item)}
                className="block h-full rounded-2xl border border-line bg-paper p-5 hover:border-blue"
              >
                <span className="text-sm font-semibold text-blue">
                  {TYPE_SINGULAR[item.type]}
                </span>
                <span className="font-display mt-1 block text-2xl font-extrabold leading-tight tracking-tight">
                  {item.title}
                </span>
                <span className="mt-2 block text-ink-soft">{item.summary}</span>
                <span className="mt-3 block text-sm text-ink-soft">
                  {formatDate(item.date)}
                  {item.tags.length > 0 && `, ${item.tags.join(", ")}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
