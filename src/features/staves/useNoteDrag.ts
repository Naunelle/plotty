import { useRef, useState, type PointerEvent } from "react";
import { intensityAt, type Stave } from "../../model/staves.ts";
import type { ThreadPlace } from "../../model/story/intensities.ts";

/** A smaller move is a click. */
const LEAST_PX = 4;

export interface DraggedNote {
  place: ThreadPlace;
  value: number;
}

/** Dragging a note up or down its stave. The story changes when the note is dropped. */
export function useNoteDrag(onDrop: (dragged: DraggedNote) => void) {
  const from = useRef<number | null>(null);
  const last = useRef<DraggedNote | null>(null);
  /** The click that follows a drag, or a finger that was held down, isn't meant as one. */
  const endsInClick = useRef(true);
  const [dragged, setDragged] = useState<DraggedNote | null>(null);

  const show = (now: DraggedNote | null) => {
    last.current = now;
    setDragged(now);
  };
  const end = () => {
    from.current = null;
    show(null);
  };

  return {
    dragged,
    /** Lets go without changing the story, because the press became something else. */
    cancel: () => {
      endsInClick.current = false;
      end();
    },
    isClick: () => endsInClick.current,
    propsFor: (place: ThreadPlace, stave: Stave) => ({
      onPointerDown: (e: PointerEvent<SVGGElement>) => {
        endsInClick.current = true;
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        from.current = e.clientY;
      },
      onPointerMove: (e: PointerEvent<SVGGElement>) => {
        const drawing = e.currentTarget.ownerSVGElement;
        if (from.current === null || !drawing) return;
        if (!last.current && Math.abs(e.clientY - from.current) < LEAST_PX) return;
        endsInClick.current = false;
        const value = intensityAt(stave, e.clientY - drawing.getBoundingClientRect().top);
        show({ place, value });
      },
      onPointerUp: () => {
        if (last.current) onDrop(last.current);
        end();
      },
      onPointerCancel: end,
    }),
  };
}

export type NoteDrag = ReturnType<typeof useNoteDrag>;
