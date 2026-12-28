import { useState } from "react";
import { otherSide } from "../../model/dockSides.ts";
import { useSetting } from "../../state/useSetting.ts";
import {
  FIND_HEIGHT,
  FIND_WIDTH,
  findHeightSetting,
  findSideSetting,
  findWidthSetting,
} from "../../storage/settings.ts";
import { useSize } from "../../ui/useSize.ts";
import { useIsNarrow } from "../docks/useIsNarrow.ts";

/** The Find & replace panel, at the right of the view or below it. */
export function useFind() {
  const [isOpen, setOpen] = useState(false);
  const [side, setSide] = useSetting(findSideSetting);
  return {
    isOpen,
    side: useIsNarrow() ? "bottom" : side,
    width: { ...FIND_WIDTH, ...useSize(findWidthSetting) },
    height: { ...FIND_HEIGHT, ...useSize(findHeightSetting) },
    toggle: () => setOpen(!isOpen),
    close: () => setOpen(false),
    move: () => setSide(otherSide(side)),
  } as const;
}
