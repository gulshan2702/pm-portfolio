"use client";

import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { isClick } from "@/lib/drag";

/**
 * Wraps a board item so a mouse can pick it up. Only mouse pointers drag, so touch scrolling
 * is never hijacked. A press that barely moves stays a click (isClick), so links still open.
 * The outer element carries the one-time settle-in animation; the inner one carries the drag
 * offset, so the two transforms never fight.
 */
export function Draggable({
  children,
  className = "",
  style,
  index = 0,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  index?: number;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<{ px: number; py: number; ox: number; oy: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);

  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    gesture.current = { px: e.clientX, py: e.clientY, ox: pos.x, oy: pos.y, moved: false };
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g) return;
    const dx = e.clientX - g.px;
    const dy = e.clientY - g.py;
    if (!g.moved) {
      if (isClick(dx, dy)) return;
      g.moved = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setPos({ x: g.ox + dx, y: g.oy + dy });
  }

  function up(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    gesture.current = null;
    if (!g?.moved) return;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    suppressClick.current = true;
    setTimeout(() => {
      suppressClick.current = false;
    }, 60);
  }

  function swallowClick(e: MouseEvent<HTMLDivElement>) {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  return (
    <div
      className={`settle ${className}`}
      style={{ ...style, ["--i" as string]: index } as CSSProperties}
    >
      <div
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onClickCapture={swallowClick}
        onDragStart={(e) => e.preventDefault()}
        className={dragging ? "cursor-grabbing select-none" : "md:cursor-grab"}
        style={{
          transform: `translate(${pos.x}px, ${pos.y}px)`,
          position: "relative",
          zIndex: dragging ? 30 : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}
