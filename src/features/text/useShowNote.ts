import { useEffect, type RefObject } from "react";
import { useWorkspace } from "../workspace/workspace.ts";

/** Scrolls to the note that is selected, and to its passage. */
export function useShowNote(frame: RefObject<HTMLElement | null>): void {
  const { selected, isOpen } = useWorkspace().notes;
  useEffect(() => {
    if (!selected) return;
    const id = CSS.escape(selected);
    for (const place of [`[data-passage="${id}"]`, `[data-note="${id}"]`])
      frame.current?.querySelector(place)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [frame, selected, isOpen]);
}
