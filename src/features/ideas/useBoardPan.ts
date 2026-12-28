import { useRef, type PointerEvent, type RefObject } from "react";

/** A smaller move is a click. */
const LEAST_PX = 4;

/** Dragging the empty board with a mouse scrolls it. A finger does that by itself. */
export function useBoardPan(scroller: RefObject<HTMLElement | null>, onClick: () => void) {
  const pan = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  return {
    onPointerDown: (e: PointerEvent) => {
      if (e.target !== e.currentTarget || e.button !== 0) return;
      pan.current = { x: e.clientX, left: scroller.current?.scrollLeft ?? 0, moved: false };
      if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: PointerEvent) => {
      if (!pan.current || e.pointerType !== "mouse") return;
      const by = e.clientX - pan.current.x;
      pan.current.moved ||= Math.abs(by) > LEAST_PX;
      if (pan.current.moved) scroller.current?.scrollTo({ left: pan.current.left - by });
    },
    onPointerUp: () => {
      if (pan.current && !pan.current.moved) onClick();
      pan.current = null;
    },
    onPointerCancel: () => {
      pan.current = null;
    },
  };
}
