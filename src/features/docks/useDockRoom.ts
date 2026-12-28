import type { CSSProperties } from "react";
import { useWorkspace } from "../workspace/workspace.ts";
import { takesTextPanel } from "../text/textPanelViews.ts";

/** The columns and rows that open docks take from the view. */
export function useDockRoom(view: string): CSSProperties {
  const { find, textPanel } = useWorkspace();
  const docks = [
    { ...find, slot: "find", side: find.side, isShown: find.isOpen },
    {
      ...textPanel,
      slot: "text",
      side: textPanel.sideIn(view),
      isShown: textPanel.isOpen && takesTextPanel(view),
    },
  ];
  const shown = docks.filter(({ isShown }) => isShown);
  /** Part of the window stays free for the view. */
  const most = 75 / shown.filter(({ side }) => side === "bottom").length;
  return Object.fromEntries(
    shown.map(({ slot, side, width, height }) =>
      side === "right"
        ? [`--${slot}-column`, `min(${width.size}px, 100vw)`]
        : [`--${slot}-row`, `min(${height.size}px, ${most}vh)`],
    ),
  );
}
