import { useSetting } from "../../state/useSetting.ts";
import { jotterBoxSetting, jotterOpenSetting } from "../../storage/settings.ts";
import { screenSize } from "../../ui/useScreenSize.ts";
import { useBox } from "../../ui/useBox.ts";

const START = () => ({
  x: 24,
  y: Math.max(150, Math.min(560, screenSize().h - 370)),
  w: 310,
  h: 330,
  collapsed: false,
});

/** The Jotter: notes on the scene in focus, on a chapter, on a part or on the whole book. */
export function useJotter() {
  const [isOpen, setOpen] = useSetting(jotterOpenSetting);
  const box = useBox(jotterBoxSetting, START);
  return { ...box, isOpen, toggle: () => setOpen(!isOpen) };
}
