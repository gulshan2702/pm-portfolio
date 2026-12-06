import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Note } from "@/components/Note";
import { getBySlug, loadAll } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return loadAll()
    .filter((i) => i.type === "note")
    .map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = getBySlug(loadAll(), slug);
  if (!item || item.type !== "note") return {};
  return {
    title: item.title,
    description: item.summary,
    openGraph: { title: item.title, description: item.summary, type: "article" },
  };
}

export default async function NotePage({ params }: PageProps<"/notes/[slug]">) {
  const { slug } = await params;
  const item = getBySlug(loadAll(), slug);
  if (!item || item.type !== "note") notFound();

  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/notes" className="inline-flex min-h-11 items-center text-sm font-semibold text-blue underline">
        All notes
      </Link>
      <article>
        <h1 className="mt-2 text-4xl sm:text-5xl">{item.title}</h1>
        <p className="mt-3 text-sm text-ink-soft">{item.date}</p>
        {!item.published && (
          <p className="mt-4 inline-block rounded-md bg-[var(--sticky-pink)] px-3 py-1 text-sm font-semibold">
            Draft: visible in development only
          </p>
        )}
        <div className="piece-body mt-6">
          <MDXRemote source={item.body} components={{ Note }} />
        </div>
      </article>
    </main>
  );
}
