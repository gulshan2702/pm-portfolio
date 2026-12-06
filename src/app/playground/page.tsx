import type { Metadata } from "next";
import { RiceTool } from "@/components/RiceTool";

export const metadata: Metadata = { title: "RICE playground" };

export default function PlaygroundPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-10">
      <h1 className="text-4xl sm:text-5xl">What would you cut first?</h1>
      <p className="mt-3 max-w-[60ch] text-ink-soft">
        Score your own backlog with RICE. Change a number and the ranking updates. Save it to get a
        link you can send to your team.
      </p>
      <div className="mt-8">
        <RiceTool />
      </div>
    </main>
  );
}
