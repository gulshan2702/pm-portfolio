import Link from "next/link";
import { hrefFor, TYPE_SINGULAR, type ContentItem } from "@/lib/content-utils";
import { site } from "@/lib/site";
import { Cursor } from "./Cursor";
import { Frame } from "./Frame";
import { Sticky } from "./Sticky";

export type BoardFrame = Pick<ContentItem, "slug" | "title" | "type" | "summary" | "tags">;

function SampleBars() {
  const rows = [
    ["Search", "88%", "var(--blue)"],
    ["Reminders", "60%", "#7e93ff"],
    ["Templates", "35%", "#bcc7ff"],
  ] as const;
  return (
    <span aria-hidden="true" className="mt-3 block text-[11px]">
      {rows.map(([name, width, color]) => (
        <span key={name} className="mb-1.5 block">
          {name}
          <span className="mt-0.5 block h-1.5 rounded" style={{ width, background: color }} />
        </span>
      ))}
    </span>
  );
}

export function Board({ frames }: { frames: BoardFrame[] }) {
  let n = 0;
  const next = () => n++;

  return (
    <section aria-labelledby="board-title" className="board rounded-3xl border border-line px-5 py-6 md:px-10 md:py-10">
      <div className="inline-flex items-center gap-2 rounded-xl border border-line bg-paper py-1.5 pl-2 pr-3 text-xs font-semibold">
        <span
          aria-hidden="true"
          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue text-[10px] text-white"
        >
          GK
        </span>
        Gulshan&apos;s PM board
      </div>

      <div className="mt-6 max-w-[520px] lg:mt-10">
        <h1 id="board-title" className="text-5xl sm:text-6xl">
          Hi, I&apos;m Gulshan.
          <br />
          <span className="marker">Pick anything up.</span>
        </h1>
        <p className="mt-5 text-balance text-ink-soft">{site.role}.</p>
        <p className="mt-2 text-sm text-ink-soft">
          A working board of my product work, with the tools and ideas behind it.
        </p>
      </div>

      {/* Stickies, cursors and the playground bubble. Floats top-right on desktop, stacks on mobile. */}
      <div className="sticky-zone">
        {site.stickies.map((s) => (
          <Sticky key={s.id} sticky={s} index={next()} />
        ))}
        <Cursor label="Gulshan" color="var(--cursor-purple)" style={{ left: "4%", top: "66%" }} />
        <Cursor label="You" color="var(--cursor-green)" style={{ left: "38%", top: "34%" }} slow />
        <Link href="/playground" className="cut-bubble">
          What would you cut first?
        </Link>
      </div>

      <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {frames.length === 0 && (
          <li>
            <Frame
              index={next()}
              label="Coming soon"
              title="Case studies are being written"
              summary="The first ones land here soon. In the meantime, the playground below works."
            />
          </li>
        )}
        {frames.map((f) => (
          <li key={f.slug}>
            <Frame
              index={next()}
              label={TYPE_SINGULAR[f.type]}
              title={f.title}
              summary={f.summary}
              tags={f.tags}
              href={hrefFor(f)}
            />
          </li>
        ))}
        <li>
          <Frame
            index={next()}
            label="Playground"
            title="RICE prioritiser"
            summary="Score your own backlog and share the ranking."
            href="/playground"
          >
            <SampleBars />
          </Frame>
        </li>
        <li>
          <Frame
            index={next()}
            label="All work"
            title="See everything"
            summary="Case studies, teardowns and UI/UX pieces, filterable by skill."
            href="/work"
          />
        </li>
      </ul>
    </section>
  );
}
