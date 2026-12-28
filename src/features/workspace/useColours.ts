import { useCallback, useState } from "react";
import { useSetting } from "../../state/useSetting.ts";
import { coloursOpenSetting } from "../../storage/settings.ts";

export type ColourMode = "scene" | "chapter" | "text" | "highlight";

/** The Colours window: whether it is open, and what it colours. */
export function useColours() {
  const [isOpen, setOpen] = useSetting(coloursOpenSetting);
  const [mode, setMode] = useState<ColourMode>("scene");
  /** A scene chosen by its colour button, instead of by a click on the scene itself. */
  const [pinned, setPinned] = useState<string | null>(null);

  const follow = useCallback(() => {
    setMode("scene");
    setPinned(null);
  }, []);

  return {
    isOpen,
    mode,
    pinned,
    setMode,
    toggle: () => setOpen(!isOpen),
    show: (next: ColourMode, sceneId: string | null = null) => {
      setOpen(true);
      setMode(next);
      setPinned(sceneId);
    },
    /** From now on, colours the scene that is clicked. */
    follow,
  };
}
