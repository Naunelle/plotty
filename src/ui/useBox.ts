import { useState } from "react";
import { useSetting } from "../state/useSetting.ts";
import type { Setting } from "../storage/settings.ts";
import { screenSize } from "./useScreenSize.ts";
import { broughtBack, type Box } from "./windowBox.ts";

/** Where a floating window is, and its size. Both are remembered for the next visit. */
export function useBox<B extends Box>(setting: Setting<B | null>, start: () => B) {
  const [kept, keep] = useSetting(setting);
  const [box, setBox] = useState(() => kept ?? start());
  const place = (to: B) => {
    setBox(to);
    keep(to);
  };
  return {
    box,
    setBox,
    keepBox: keep,
    place,
    /** Moves the window so that all of it is on the screen. */
    bringBack: () => place(broughtBack(box, screenSize())),
  };
}

export type BoxState<B extends Box> = ReturnType<typeof useBox<B>>;
