import { useState } from "react";
import { useSetting } from "../../state/useSetting.ts";
import { findSideSetting } from "../../storage/settings.ts";

/** The Find & replace panel, at the right of the view or below it. */
export function useFind() {
  const [isOpen, setOpen] = useState(false);
  const [side, setSide] = useSetting(findSideSetting);
  return {
    isOpen,
    side,
    toggle: () => setOpen(!isOpen),
    close: () => setOpen(false),
    move: () => setSide(side === "right" ? "bottom" : "right"),
  };
}
