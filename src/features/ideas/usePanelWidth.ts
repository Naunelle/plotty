import { useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

const OPEN = 380;
const WIDEST = 620;
/** The tab stays in sight beside the panel. */
const TAB = 24;
/** A narrower panel is of no use, so it closes. */
const NARROWEST = 40;
/** A smaller move is a click. */
const LEAST_PX = 5;

const KEYS = new Map([
  ["ArrowLeft", 20],
  ["ArrowRight", -20],
]);

/** How wide a panel is that its tab opens, closes and resizes. It starts closed. */
export function usePanelWidth(room: RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState(0);
  const pull = useRef<{ x: number; start: number; now: number } | null>(null);
  const isClick = useRef(true);
  const within = (to: number) =>
    Math.round(Math.max(0, Math.min(to, WIDEST, (room.current?.clientWidth ?? WIDEST) - TAB)));
  const settle = (to: number) => setWidth(to < NARROWEST ? 0 : to);
  const letGo = () => {
    if (pull.current && !isClick.current) settle(pull.current.now);
    pull.current = null;
  };
  return {
    width,
    open: () => {
      if (!width) setWidth(within(OPEN));
    },
    /** Goes on the tab. */
    tab: {
      onClick: () => {
        if (isClick.current) setWidth(width ? 0 : within(OPEN));
        isClick.current = true;
      },
      onKeyDown: (e: KeyboardEvent) => {
        const by = KEYS.get(e.key);
        if (!by) return;
        e.preventDefault();
        settle(within((width || NARROWEST) + by));
      },
      onPointerDown: (e: PointerEvent) => {
        if (e.button !== 0) return;
        isClick.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        pull.current = { x: e.clientX, start: width, now: width };
      },
      onPointerMove: (e: PointerEvent) => {
        if (!pull.current) return;
        const by = pull.current.x - e.clientX;
        if (Math.abs(by) > LEAST_PX) isClick.current = false;
        if (isClick.current) return;
        pull.current.now = within(pull.current.start + by);
        setWidth(pull.current.now);
      },
      onPointerUp: letGo,
      onPointerCancel: letGo,
    },
  };
}
