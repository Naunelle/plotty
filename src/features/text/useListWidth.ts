import { useState } from "react";
import { useSetting } from "../../state/useSetting.ts";
import { textListWidthSetting } from "../../storage/settings.ts";

/** How wide the list is. Remembered once a drag ends. */
export function useListWidth() {
  const [kept, keep] = useSetting(textListWidthSetting);
  const [width, setWidth] = useState(kept);
  return { width, setWidth, keep };
}
