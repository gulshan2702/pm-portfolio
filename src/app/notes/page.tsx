import type { Metadata } from "next";
import Link from "next/link";
import { filterContent, hrefFor, loadAll } from "@/lib/content";

export const metadata: Metadata = {
  title: "Notes",
  description: "Short notes on product management: prioritisation, metrics and discovery.",
};

export default function NotesPage() {
  const notes = filterContent(loadAll(), { type: "note" });
  return (
    <main className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="text-4xl sm:text-5xl">Notes</h1>
      <p className="mt-3 text-ink-soft">Short thoughts on how I work, written as I learn.</p>
      {notes.length === 0 ? (
        <p className="mt-10 rounded-xl border border-line bg-paper p-5">
          The first notes are on the way. Meanwhile, <Link href="/playground" className="font-semibold text-blue underline">try the RICE playground</Link>.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {notes.map((n) => (
            <li key={n.slug}>
              <Link href={hrefFor(n)} className="block rounded-xl border border-line bg-paper p-5 hover:border-blue">
                <span className="font-display block text-xl font-extrabold">{n.title}</span>
                <span className="mt-1 block text-ink-soft">{n.summary}</span>
                <span className="mt-2 block text-sm text-ink-soft">{n.date}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
