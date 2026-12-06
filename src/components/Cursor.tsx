import type { CSSProperties } from "react";

/** A decorative "live cursor". Hidden from assistive tech and from small screens. */
export function Cursor({
  label,
  color,
  style,
  slow = false,
}: {
  label: string;
  color: string;
  style: CSSProperties;
  slow?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`cursor-wander pointer-events-none absolute hidden lg:block ${slow ? "cursor-slow" : ""}`}
      style={style}
    >
      <svg width="18" height="18" viewBox="0 0 18 18">
        <path d="M2 2 L15 8 L9 10 L7 16 Z" fill={color} />
      </svg>
      <span
        className="ml-2.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
        style={{ background: color }}
      >
        {label}
      </span>
    </div>
  );
}
