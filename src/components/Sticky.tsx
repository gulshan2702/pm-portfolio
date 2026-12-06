import type { CSSProperties } from "react";
import type { Sticky as StickyData } from "@/lib/site";
import { Draggable } from "./Draggable";

const COLOR = {
  yellow: "var(--sticky-yellow)",
  pink: "var(--sticky-pink)",
  green: "var(--sticky-green)",
} as const;

export function Sticky({ sticky, index }: { sticky: StickyData; index: number }) {
  return (
    <Draggable
      index={index}
      className="sticky-pos"
      style={{ "--x": `${sticky.x}%`, "--y": `${sticky.y}%` } as CSSProperties}
    >
      <p
        className="sticky-note"
        style={{ background: COLOR[sticky.color], "--r": `${sticky.rotate}deg` } as CSSProperties}
      >
        {sticky.text}
      </p>
    </Draggable>
  );
}
