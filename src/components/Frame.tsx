import Link from "next/link";
import type { ReactNode } from "react";
import { Draggable } from "./Draggable";

export interface FrameProps {
  label: string;
  title: string;
  summary: string;
  tags?: string[];
  /** Omit for a non-clickable frame (the empty-board message). */
  href?: string;
  index: number;
  children?: ReactNode;
}

const card = "block h-full rounded-md border border-line bg-paper p-4 shadow-[0_1px_0_#e3e6f2]";

export function Frame({ label, title, summary, tags = [], href, index, children }: FrameProps) {
  const body = (
    <>
      <span className="font-display block text-lg font-extrabold leading-snug tracking-tight">{title}</span>
      <span className="mt-1.5 line-clamp-3 block text-sm text-ink-soft">{summary}</span>
      {children}
      {tags.length > 0 && (
        <span className="mt-3 flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((t) => (
            <span key={t} className="rounded-full bg-[#e6ecff] px-2.5 py-0.5 text-[11px] font-semibold text-[#2a45c9]">
              {t}
            </span>
          ))}
        </span>
      )}
    </>
  );

  return (
    <Draggable index={index}>
      <span className="mb-1.5 block text-[11px] font-semibold text-blue">{label}</span>
      {href ? (
        <Link href={href} className={`${card} hover:border-blue`}>
          {body}
        </Link>
      ) : (
        <div className={card}>{body}</div>
      )}
    </Draggable>
  );
}
