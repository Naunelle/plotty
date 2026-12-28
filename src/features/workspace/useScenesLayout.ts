import { useCallback, useState } from "react";
import { useSetting } from "../../state/useSetting.ts";
import { detailFoldsSetting } from "../../storage/settings.ts";

export type ScenesMode = "overview" | "detail";
export type DetailStyle = "cards" | "list";

/** The ids that are folded. Anything new starts unfolded. */
function foldsOf([folded, setFolded]: readonly [string[], (ids: string[]) => void]) {
  const others = (id: string) => folded.filter((x) => x !== id);
  return {
    has: (id: string) => folded.includes(id),
    toggle: (id: string) => setFolded(folded.includes(id) ? others(id) : [...folded, id]),
    open: (id: string) => setFolded(others(id)),
    set: setFolded,
  };
}

/** How the Scenes view was left. */
export function useScenesLayout() {
  const [mode, setMode] = useState<ScenesMode>("overview");
  const [style, setStyle] = useState<DetailStyle>("cards");
  const [revealed, setRevealed] = useState<string | null>(null);
  const columns = foldsOf(useState<string[]>([]));
  const chapters = foldsOf(useSetting(detailFoldsSetting));
  return {
    mode,
    setMode,
    style,
    setStyle,
    columns,
    chapters,
    /** A scene to scroll to, once. */
    revealed,
    doneRevealing: useCallback(() => setRevealed(null), []),
    showInDetail: (sceneId: string, groupKey: string) => {
      chapters.open(groupKey);
      setMode("detail");
      setRevealed(sceneId);
    },
  };
}
