import { useState, type DragEvent } from "react";

/** Drag to reorder a row of tabs. */
export function useTabDrag(ids: string[], onMove: (from: number, to: number) => void) {
  const [dragged, setDragged] = useState<string | null>(null);
  const [gap, setGap] = useState<number | null>(null);
  const from = dragged === null ? -1 : ids.indexOf(dragged);
  const end = () => {
    setDragged(null);
    setGap(null);
  };

  return {
    dragged,
    /** Whether the tab would land in the gap before this position. */
    landsAt: (i: number) => dragged !== null && gap === i && i !== from && i !== from + 1,
    propsFor: (id: string, i: number) => ({
      draggable: true,
      onDragStart: (e: DragEvent) => {
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", id);
        setDragged(id);
      },
      onDragOver: (e: DragEvent) => {
        if (dragged === null) return;
        e.preventDefault();
        const box = e.currentTarget.getBoundingClientRect();
        setGap(e.clientX > box.left + box.width / 2 ? i + 1 : i);
      },
      onDrop: (e: DragEvent) => {
        e.preventDefault();
        if (from >= 0 && gap !== null) onMove(from, from < gap ? gap - 1 : gap);
        end();
      },
      onDragEnd: end,
    }),
  };
}
