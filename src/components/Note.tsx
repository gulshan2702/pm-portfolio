import type { ReactNode } from "react";

/**
 * A yellow margin note. In the article it sits in the right-hand margin on wide
 * screens and becomes an inline callout on narrow ones (see .piece-note in globals.css).
 */
export function Note({ children }: { children: ReactNode }) {
  return (
    <aside className="piece-note" aria-label="Margin note">
      {children}
    </aside>
  );
}
