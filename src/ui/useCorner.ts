import { useLayoutEffect, useRef, useState } from "react";
import { useSetting } from "../state/useSetting.ts";
import type { Setting } from "../storage/settings.ts";
import { useDrag } from "./useDrag.ts";
import { screenSize } from "./useScreenSize.ts";
import { cornerInside, type Corner } from "./windowBox.ts";

/** A small floating window that is dragged by its title, stays on the screen and is found where it was left. */
export function useCorner(setting: Setting<Corner | null>, start: () => Corner) {
  const [kept, keep] = useSetting(setting);
  const [corner, setCorner] = useState(() => kept ?? start());
  const ref = useRef<HTMLDivElement>(null);

  const fitted = (to: Corner): Corner => {
    const element = ref.current;
    if (!element) return to;
    return cornerInside(to, { w: element.offsetWidth, h: element.offsetHeight }, screenSize());
  };

  // Its own size changes too, for example when another set of colours is shown.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const fit = () =>
      setCorner((now) => {
        const size = { w: element.offsetWidth, h: element.offsetHeight };
        const next = cornerInside(now, size, screenSize());
        return next.left === now.left && next.top === now.top ? now : next;
      });
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  const title = useDrag({
    start: () => corner,
    moved: (from, dx, dy) => fitted({ left: from.left + dx, top: from.top + dy }),
    onMove: setCorner,
    onEnd: keep,
  });
  return { ref, style: { ...corner }, title };
}
