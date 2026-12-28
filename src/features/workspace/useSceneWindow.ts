import { useState } from "react";
import { useSetting } from "../../state/useSetting.ts";
import { sceneWindowSetting } from "../../storage/settings.ts";
import { screenSize } from "../../ui/useScreenSize.ts";
import { broughtBack } from "../../ui/windowBox.ts";
import type { Focus } from "./useFocus.ts";

const START = { x: 24, y: 240, w: 560, h: 480 };

/** The Edit scene window. It shows the scene in focus. */
export function useSceneWindow({ focusOn }: Focus) {
  const [isOpen, setOpen] = useState(false);
  const [kept, keep] = useSetting(sceneWindowSetting);
  const [box, setBox] = useState(kept ?? START);
  return {
    isOpen,
    box,
    setBox,
    /** Remembers where the window is for the next visit. */
    keepBox: keep,
    open: (id: string) => {
      focusOn(id);
      setOpen(true);
    },
    toggle: () => setOpen(!isOpen),
    close: () => setOpen(false),
    bringBack: () => {
      const inside = broughtBack(box, screenSize());
      setBox(inside);
      keep(inside);
    },
  };
}
