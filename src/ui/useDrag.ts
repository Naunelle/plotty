import { useRef, type PointerEvent } from "react";

interface Drag<T> {
  /** What is dragged, as it is when the drag starts. */
  start: () => T;
  /** What becomes of it once the pointer has moved this far. */
  moved: (start: T, dx: number, dy: number) => T;
  onMove: (now: T) => void;
  /** Not called when nothing moved. */
  onEnd: (last: T) => void;
}

/** Dragging with a mouse, pen or finger. Buttons inside the handle still work. */
export function useDrag<T>({ start, moved, onMove, onEnd }: Drag<T>) {
  const drag = useRef<{ x: number; y: number; start: T; last?: T } | null>(null);
  const end = () => {
    const last = drag.current?.last;
    drag.current = null;
    if (last !== undefined) onEnd(last);
  };
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.target instanceof Element && e.target.closest("button")) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, start: start() };
    },
    onPointerMove: (e: PointerEvent) => {
      const { current } = drag;
      if (!current) return;
      current.last = moved(current.start, e.clientX - current.x, e.clientY - current.y);
      onMove(current.last);
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}
