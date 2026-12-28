import type { BoxState } from "./useBox.ts";
import { useDrag } from "./useDrag.ts";
import { screenSize, useScreenSize } from "./useScreenSize.ts";
import { resizedBox, shownBox, type Box, type Limits } from "./windowBox.ts";

/** The handles of a floating window with a size: for moving it, and for resizing it. */
export function useBoxDrags<B extends Box>({ box, setBox, keepBox }: BoxState<B>, limits: Limits) {
  const shown = { ...box, ...shownBox(box, useScreenSize()) };
  const move = useDrag({
    start: () => ({ ...box, x: shown.x, y: shown.y }),
    moved: (from, dx, dy) => {
      const { x, y } = shownBox({ ...from, x: from.x + dx, y: from.y + dy }, screenSize());
      return { ...from, x, y };
    },
    onMove: setBox,
    onEnd: keepBox,
  });
  const resize = useDrag({
    start: () => shown,
    moved: (from, w, h) => resizedBox(from, { w, h }, screenSize(), limits),
    onMove: setBox,
    onEnd: keepBox,
  });
  const resizeHeight = useDrag({
    start: () => shown,
    moved: (from, _across, h) => resizedBox(from, { w: 0, h }, screenSize(), limits),
    onMove: setBox,
    onEnd: keepBox,
  });
  const { x: left, y: top, w: width, h: height } = shown;
  return { place: { left, top, width, height }, move, resize, resizeHeight };
}
