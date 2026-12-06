import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto max-w-6xl px-5 py-8 text-sm text-ink-soft">
        <p>
          {site.name}. Built with Next.js, Supabase and Vercel. New case studies, teardowns and
          notes arrive as I write them.
        </p>
      </div>
    </footer>
  );
}
