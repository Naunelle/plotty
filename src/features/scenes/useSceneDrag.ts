import { createContext, useContext, useState, type DragEvent } from "react";
import type { Card } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";

type Side = "before" | "after";

const sideOf = (e: DragEvent): Side => {
  const box = e.currentTarget.getBoundingClientRect();
  return e.clientY < box.top + box.height / 2 ? "before" : "after";
};

/** Dragging scenes onto each other, or into a place that takes them. */
export function useSceneDrag() {
  const project = useProject();
  const [dragged, setDragged] = useState<string | null>(null);
  const [over, setOver] = useState<{ key: string; side?: Side } | null>(null);
  const end = () => {
    setDragged(null);
    setOver(null);
  };
  const target = (key: string, sideAt: (e: DragEvent) => Side | undefined, drop: Drop) => ({
    onDragOver: (e: DragEvent) => {
      if (dragged === null) return;
      e.preventDefault();
      e.stopPropagation();
      const side = sideAt(e);
      if (over?.key !== key || over.side !== side) setOver({ key, side });
    },
    onDragLeave: (e: DragEvent) => {
      const isLeaving = !(
        e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)
      );
      if (isLeaving && over?.key === key) setOver(null);
    },
    onDrop: (e: DragEvent) => {
      if (dragged === null) return;
      e.preventDefault();
      e.stopPropagation();
      drop(dragged, sideAt(e) ?? "after");
      end();
    },
  });

  return {
    isDragging: dragged !== null,
    /** Goes on what is dragged. The whole scene is shown under the pointer. */
    handle: (id: string) => ({
      draggable: true,
      onDragStart: (e: DragEvent) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
        const scene = e.currentTarget.closest("[data-scene]");
        if (scene) e.dataTransfer.setDragImage(scene, 12, 12);
        // Changing the page while the drag starts would end it in Chrome.
        setTimeout(() => setDragged(id));
      },
      onDragEnd: end,
    }),
    /** A scene, which takes another before or after it. */
    scene: (card: Card) => ({
      "data-drop": over?.key === card.id ? over.side : undefined,
      ...target(card.id, sideOf, (id, side) =>
        project.update((s) => s.moves.drop(id, card.id, side)),
      ),
    }),
    /** Any other place that takes scenes. */
    zone: (key: string, drop: (id: string) => void) => ({
      "data-drop": over?.key === key ? "into" : undefined,
      ...target(key, () => undefined, drop),
    }),
  };
}

type Drop = (id: string, side: Side) => void;

export type SceneDrag = ReturnType<typeof useSceneDrag>;

/** How near an edge the pointer has to be, and how far each step scrolls, in pixels. */
const DOWN = { edge: 48, by: 14 };
const ACROSS = { edge: 56, by: 16 };

const step = ({ edge, by }: typeof DOWN, at: number, from: number, to: number) =>
  at < from + edge ? -by : at > to - edge ? by : 0;

/** Scrolls a list while something is dragged near its top or bottom. */
export function scrollDown(e: Pick<DragEvent, "clientY" | "currentTarget">): void {
  const { top, bottom } = e.currentTarget.getBoundingClientRect();
  e.currentTarget.scrollTop += step(DOWN, e.clientY, top, bottom);
}

/** Scrolls a row while something is dragged near its left or right end. */
export function scrollAcross(e: Pick<DragEvent, "clientX" | "currentTarget">): void {
  const { left, right } = e.currentTarget.getBoundingClientRect();
  e.currentTarget.scrollLeft += step(ACROSS, e.clientX, left, right);
}

export const DragContext = createContext<SceneDrag | null>(null);

/** For scenes that are shown by a component of their own. */
export function useDragContext(): SceneDrag {
  const drag = useContext(DragContext);
  if (!drag) throw new Error("useDragContext needs a DragContext above it");
  return drag;
}
