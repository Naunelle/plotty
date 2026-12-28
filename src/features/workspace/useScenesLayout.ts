import { useCallback, useState } from "react";
import { useSetting } from "../../state/useSetting.ts";
import { detailFoldsSetting } from "../../storage/settings.ts";
import { foldsOf } from "./folds.ts";

export type ScenesMode = "overview" | "detail";
export type DetailStyle = "cards" | "list";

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
