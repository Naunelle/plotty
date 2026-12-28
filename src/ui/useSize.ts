import { useState } from "react";
import { useSetting } from "../state/useSetting.ts";
import type { Setting } from "../storage/settings.ts";

/** The size of something with an edge to drag. Remembered once a drag ends. */
export function useSize(setting: Setting<number>) {
  const [kept, keep] = useSetting(setting);
  const [size, setSize] = useState(kept);
  return { size, setSize, keep };
}
