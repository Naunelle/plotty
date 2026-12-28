import { useCallback, useState } from "react";
import { useSetting } from "../../state/useSetting.ts";
import { coloursOpenSetting } from "../../storage/settings.ts";

export type ColourMode = "scene" | "chapter" | "text" | "highlight";

interface Pinned {
  mode: ColourMode;
  id: string;
}

/** The Colours window: whether it is open, and what it colours. */
export function useColours() {
  const [isOpen, setOpen] = useSetting(coloursOpenSetting);
  const [mode, setMode] = useState<ColourMode>("scene");
  /** The scene or chapter whose colour button was pressed. */
  const [pinned, setPinned] = useState<Pinned | null>(null);

  const follow = useCallback(() => {
    setMode("scene");
    setPinned(null);
  }, []);
  const unpinChapter = useCallback(
    () => setPinned((pin) => (pin?.mode === "chapter" ? null : pin)),
    [],
  );

  return {
    isOpen,
    mode,
    /** The id that was pinned for this mode, if any. */
    pinnedFor: (of: ColourMode) => (pinned?.mode === of ? pinned.id : null),
    unpinChapter,
    setMode,
    toggle: () => setOpen(!isOpen),
    show: (next: ColourMode, id: string | null = null) => {
      setOpen(true);
      setMode(next);
      setPinned(id === null ? null : { mode: next, id });
    },
    /** From now on, colours the scene that is clicked. */
    follow,
  };
}
