import { useState } from "react";
import { sceneWindowSetting } from "../../storage/settings.ts";
import { useBox } from "../../ui/useBox.ts";
import type { Focus } from "./useFocus.ts";

const START = () => ({ x: 24, y: 240, w: 560, h: 480 });

/** The Edit scene window. It shows the scene in focus. */
export function useSceneWindow({ focusOn }: Focus) {
  const [isOpen, setOpen] = useState(false);
  const box = useBox(sceneWindowSetting, START);
  return {
    ...box,
    isOpen,
    open: (id: string) => {
      focusOn(id);
      setOpen(true);
    },
    toggle: () => setOpen(!isOpen),
    close: () => setOpen(false),
  };
}
