import Link from "next/link";
import type { ReactNode } from "react";

export interface BrowserTab {
  label: string;
  href: string;
  active?: boolean;
}

/**
 * Reading frame for a piece: a browser-style window on wide screens (tabs are real
 * links to related work), collapsing to a plain header on phones.
 */
export function BrowserWindow({
  tabs,
  path,
  children,
}: {
  tabs: BrowserTab[];
  path: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-paper shadow-[0_18px_40px_rgba(20,28,60,0.14)]">
      {/* Tab strip: wide screens only */}
      <div className="hidden items-end gap-1 bg-[var(--chrome-tab)] px-3 pt-2 md:flex">
        <span aria-hidden="true" className="mb-3 mr-3 flex gap-1.5">
          <i className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <i className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <i className="h-3 w-3 rounded-full bg-[#28c840]" />
        </span>
        <nav aria-label="Open pieces" className="flex min-w-0 items-end gap-1">
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className={`inline-flex min-h-11 max-w-[11rem] items-center truncate rounded-t-lg px-4 text-xs font-semibold ${
                tab.active ? "bg-paper" : "bg-[var(--chrome)] hover:bg-white"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>

      {/* Address bar */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-2 text-xs text-ink-soft">
        <span className="hidden md:inline" aria-hidden="true">
          &larr; &rarr;
        </span>
        <Link href="/work" className="inline-flex min-h-11 items-center font-semibold text-ink md:hidden">
          &larr; All work
        </Link>
        <span className="hidden flex-1 truncate rounded-full bg-board px-4 py-1.5 md:block">{path}</span>
      </div>

      <div>{children}</div>
    </div>
  );
}
