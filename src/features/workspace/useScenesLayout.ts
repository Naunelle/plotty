import { useCallback, useState } from "react";

export type ScenesMode = "overview" | "detail";
export type DetailStyle = "cards" | "list";

/** The ids that are folded. Anything new starts unfolded. */
function useFolds() {
  const [folded, setFolded] = useState<string[]>([]);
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
  const columns = useFolds();
  const chapters = useFolds();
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
