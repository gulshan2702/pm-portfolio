import { Board } from "@/components/Board";
import { getFeatured, loadAll } from "@/lib/content";

export default function Home() {
  const frames = getFeatured(loadAll(), 6).map(({ slug, title, type, summary, tags }) => ({
    slug,
    title,
    type,
    summary,
    tags,
  }));

  return (
    <main className="mx-auto max-w-6xl px-5 py-6 sm:py-8">
      <Board frames={frames} />
    </main>
  );
}
