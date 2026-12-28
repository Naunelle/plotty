import { moveDock, sideFor, toggleLock, type DockSide } from "../../model/dockSides.ts";
import { useSetting } from "../../state/useSetting.ts";
import {
  TEXT_PANEL_HEIGHT,
  TEXT_PANEL_WIDTH,
  textPanelHeightSetting,
  textPanelOpenSetting,
  textPanelSidesSetting,
  textPanelWidthSetting,
} from "../../storage/settings.ts";
import { useSize } from "../../ui/useSize.ts";
import { useIsNarrow } from "../docks/useIsNarrow.ts";

/** Less of the panel than this counts as slid out of the window. */
const IN_SIGHT = 120;

/** The panel with the text of the scene in focus, beside a view or below it. */
export function useTextPanel() {
  const [isOpen, setOpen] = useSetting(textPanelOpenSetting);
  const [sides, setSides] = useSetting(textPanelSidesSetting);
  const isNarrow = useIsNarrow();
  const width = { ...TEXT_PANEL_WIDTH, ...useSize(textPanelWidthSetting) };
  const height = { ...TEXT_PANEL_HEIGHT, ...useSize(textPanelHeightSetting) };
  /** A panel that was slid out comes back, or it would open where nobody sees it. */
  const open = () => {
    setOpen(true);
    for (const { size, start, setSize, keep } of [width, height]) {
      if (size >= IN_SIGHT) continue;
      setSize(start);
      keep(start);
    }
  };
  return {
    isOpen,
    width,
    height,
    open,
    close: () => setOpen(false),
    toggle: () => (isOpen ? setOpen(false) : open()),
    sideIn: (view: string): DockSide => (isNarrow ? "bottom" : sideFor(sides, view)),
    move: (view: string) => setSides(moveDock(sides, view)),
    isLocked: (view: string) => view in sides.locked,
    toggleLock: (view: string) => setSides(toggleLock(sides, view)),
  };
}
