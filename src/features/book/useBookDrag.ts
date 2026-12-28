/* Dragging chapters and parts, with Pragmatic drag and drop. See "Reusing components" in architecture.md. */
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter";
import { useEffect, useRef, useState, type RefObject } from "react";
import type { BandDrag, BandTarget } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";

/** What each place takes. A part that is dragged over a chapter lands on the chapter's band. */
const TAKES: Record<BandTarget["t"], BandDrag["t"][]> = {
  card: ["ch"],
  band: ["ch", "part"],
  new: ["ch"],
  none: ["ch"],
};

/** Carries what is dragged, so that a place can tell it from anything else. */
class Dragged {
  readonly what: BandDrag;
  constructor(what: BandDrag) {
    this.what = what;
  }
}

const draggedIn = (data: Record<string, unknown>): BandDrag | null =>
  data.dragged instanceof Dragged ? data.dragged.what : null;

const isItself = (drag: BandDrag, target: BandTarget): boolean =>
  drag.t === "ch"
    ? target.t === "card" && target.id === drag.id
    : target.t === "band" && target.key === drag.key;

/** Makes an element draggable, by itself or as the grip of a larger one. */
export function useDragged<E extends HTMLElement>(
  t: "ch" | "part",
  id: string,
  whole?: RefObject<HTMLElement | null>,
): RefObject<E | null> {
  const ref = useRef<E>(null);
  useEffect(() => {
    if (!ref.current) return;
    return draggable({
      element: ref.current,
      getInitialData: () => ({ dragged: new Dragged(t === "ch" ? { t, id } : { t, key: id }) }),
      onGenerateDragPreview: ({ nativeSetDragImage }) => {
        if (whole?.current) nativeSetDragImage?.(whole.current, 12, 12);
      },
    });
  }, [t, id, whole]);
  return ref;
}

/** Makes an element a place to drop on. Gives back whether something would land there now. */
export function useDropPlace(ref: RefObject<HTMLElement | null>, target: BandTarget): boolean {
  const project = useProject();
  const [isOver, setOver] = useState(false);
  const latest = useRef(target);
  useEffect(() => {
    latest.current = target;
  });
  useEffect(() => {
    if (!ref.current) return;
    return dropTargetForElements({
      element: ref.current,
      canDrop: ({ source }) => {
        const drag = draggedIn(source.data);
        return !!drag && TAKES[latest.current.t].includes(drag.t);
      },
      // A chapter lies in a band, and both are told. Only the innermost place counts.
      onDropTargetChange: ({ location, self, source }) => {
        const drag = draggedIn(source.data);
        const isInnermost = location.current.dropTargets[0]?.element === self.element;
        setOver(isInnermost && !!drag && !isItself(drag, latest.current));
      },
      onDrop: ({ location, self, source }) => {
        setOver(false);
        const drag = draggedIn(source.data);
        if (!drag || location.current.dropTargets[0]?.element !== self.element) return;
        project.update((story) => story.outline.drop(drag, latest.current));
      },
    });
  }, [ref, project]);
  return isOver;
}
