import type { Metadata } from "next";
import { WorkBrowser, type WorkCard } from "@/components/WorkBrowser";
import { loadAll } from "@/lib/content";

export const metadata: Metadata = {
  title: "Work",
  description: "Case studies, teardowns and UI/UX pieces, filterable by type and skill.",
};

export default function WorkPage() {
  const items: WorkCard[] = loadAll()
    .filter((i) => i.type !== "note")
    .map(({ slug, title, type, summary, date, tags }) => ({ slug, title, type, summary, date, tags }));

  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-5xl sm:text-6xl">Work</h1>
      <p className="mt-3 max-w-[60ch] text-lg text-ink-soft">
        What I did, what I would do on a product I did not build, and how I think about the screens
        in between. Filter by type or by the skill it shows.
      </p>
      <div className="mt-8">
        <WorkBrowser items={items} />
      </div>
    </main>
  );
}
