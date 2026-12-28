import { useScreenSize } from "../../ui/useScreenSize.ts";

/** Whether the window has no room for a panel beside the view, so that panels go below it. */
export const useIsNarrow = () => useScreenSize().w < 800;
