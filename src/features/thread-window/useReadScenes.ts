import type { Selection } from "../../model/selection.ts";
import { useWorkspace } from "../workspace/workspace.ts";

/** Selects scenes and shows their text in the panel. */
export function useReadScenes() {
  const { selection, focus, textPanel } = useWorkspace();
  return (next: Selection) => {
    selection.select(next);
    const last = next.ids.at(-1);
    if (last === undefined) return;
    focus.focusOn(last);
    textPanel.open();
  };
}
