/* Where a floating window goes. All sizes are in pixels. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Size {
  w: number;
  h: number;
}

interface Range {
  min: number;
  max: number;
}

/** How narrow, wide, short and tall a window can be made. */
export interface Limits {
  w: Range;
  h: Range;
}

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(value, high));

/** How a window is shown: never wider than the screen, and never out of reach. */
export function shownBox(box: Box, screen: Size): Box {
  const w = Math.max(200, Math.min(box.w, screen.w - 16));
  const x = Math.min(screen.w - 80, Math.max(80 - w, box.x));
  const y = Math.min(screen.h - 40, Math.max(0, box.y));
  return { x, y, w, h: Math.max(120, Math.min(box.h, screen.h - y - 8)) };
}

/** Changes a window's size, within what is useful and what fits below its top. */
export function resizedBox<B extends Box>(box: B, by: Size, screen: Size, limits: Limits): B {
  return {
    ...box,
    w: between(limits.w.min, box.w + by.w, limits.w.max),
    h: between(limits.h.min, box.h + by.h, Math.min(limits.h.max, screen.h - box.y - 8)),
  };
}

/** Moves a window so that all of it is on the screen. */
export function broughtBack<B extends Box>(box: B, screen: Size): B {
  const shown = shownBox(box, screen);
  const isInside = shown.x >= 0 && shown.x + shown.w <= screen.w && shown.y + box.h <= screen.h;
  if (isInside) return box;
  const h = Math.min(box.h, screen.h - 16);
  return {
    ...box,
    x: Math.max(8, Math.min(shown.x, screen.w - shown.w - 8)),
    y: Math.max(8, Math.min(shown.y, screen.h - h - 8)),
  };
}

export interface Corner {
  left: number;
  top: number;
}

/** Keeps the whole of a small window on the screen. */
export const cornerInside = ({ left, top }: Corner, size: Size, screen: Size): Corner => ({
  left: between(0, left, Math.max(0, screen.w - size.w)),
  top: between(0, top, Math.max(0, screen.h - size.h)),
});
