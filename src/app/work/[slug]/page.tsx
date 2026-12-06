import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { BrowserWindow, type BrowserTab } from "@/components/BrowserWindow";
import { MetricsStrip } from "@/components/MetricsStrip";
import { Note } from "@/components/Note";
import { getBySlug, getRelated, hrefFor, loadAll } from "@/lib/content";

export const dynamicParams = false;

const TYPE_LABEL = {
  "case-study": "Case study",
  teardown: "Teardown",
  ux: "UI/UX",
  note: "Note",
} as const;

export function generateStaticParams() {
  return loadAll()
    .filter((i) => i.type !== "note")
    .map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = getBySlug(loadAll(), slug);
  if (!item) return {};
  return {
    title: item.title,
    description: item.summary,
    openGraph: { title: item.title, description: item.summary, type: "article" },
  };
}

export default async function PiecePage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const all = loadAll();
  const item = getBySlug(all, slug);
  if (!item || item.type === "note") notFound();

  const related = getRelated(all, item, 3);
  const tabs: BrowserTab[] = [
    { label: "All work", href: "/work" },
    { label: item.title, href: hrefFor(item), active: true },
    ...related.map((r) => ({ label: r.title, href: hrefFor(r) })),
  ];

  return (
    <main className="mx-auto max-w-6xl px-5 py-8 sm:py-10">
      <BrowserWindow tabs={tabs} path={hrefFor(item)}>
        <div className="grid lg:grid-cols-[1fr_240px]">
          <article className="px-6 py-8 sm:px-10">
            <p className="text-sm font-semibold text-ink-soft">
              {TYPE_LABEL[item.type]}
              {item.tags.length > 0 && <span className="font-normal">, {item.tags.join(", ")}</span>}
            </p>
            <h1 className="mt-2 max-w-[22ch] text-4xl sm:text-5xl">{item.title}</h1>
            <p className="mt-4 max-w-[60ch] text-lg text-ink-soft">{item.summary}</p>
            {!item.published && (
              <p className="mt-4 inline-block rounded-md bg-[var(--sticky-pink)] px-3 py-1 text-sm font-semibold">
                Draft: visible in development only
              </p>
            )}
            <MetricsStrip metrics={item.metrics} />
            <div className="piece-body">
              <MDXRemote source={item.body} components={{ Note }} />
            </div>
          </article>

          <aside
            aria-label="Also open"
            className="border-t border-line bg-board px-6 py-6 lg:border-l lg:border-t-0 lg:px-5"
          >
            <h2 className="text-base">Also open</h2>
            {related.length === 0 ? (
              <p className="mt-3 text-sm text-ink-soft">
                More work will appear here as I add it.{" "}
                <Link href="/work" className="font-semibold text-blue underline">
                  See all work
                </Link>
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link
                      href={hrefFor(r)}
                      className="block rounded-lg border border-line bg-paper px-3 py-2 text-sm hover:border-blue"
                    >
                      <span className="font-semibold">{r.title}</span>
                      <span className="block text-ink-soft">{TYPE_LABEL[r.type]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </BrowserWindow>
    </main>
  );
}
