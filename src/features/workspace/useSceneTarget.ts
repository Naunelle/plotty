import type { MouseEvent } from "react";
import { useProject } from "../../state/useProject.ts";
import { useWorkspace } from "./workspace.ts";

/**
 * What every view adds to the element that shows a scene. A click makes it the
 * scene in focus, or stamps it while a stamp is picked.
 */
export function useSceneTarget() {
  const project = useProject();
  const { focus, selection, stamps, colours } = useWorkspace();
  return (id: string) => ({
    "data-scene": id,
    onPointerDownCapture: colours.follow,
    /** Ends a selection made in another view. A view that selects scenes puts its own click here. */
    onClick: () => {
      if (!selection.ids.includes(id)) selection.clear();
    },
    onClickCapture: (e: MouseEvent) => {
      const { picked, label } = stamps;
      if (!picked) {
        focus.focusOn(id);
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      project.update((s) =>
        s.scenes.change([id], ({ stickers }) => stickers.toggle(picked, label)),
      );
    },
  });
}
