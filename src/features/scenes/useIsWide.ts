import { useLayoutEffect, useState, type RefObject } from "react";

/** Two limits, so that a scroll bar that comes or goes can't switch it back and forth. */
const WIDE_FROM = 735;
const WIDE_UNTIL = 685;

/** Whether there is room for unplaced scenes in a column of their own. */
export function useIsWide(ref: RefObject<HTMLElement | null>): boolean {
  const [isWide, setWide] = useState(false);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setWide((now) => element.offsetWidth >= (now ? WIDE_UNTIL : WIDE_FROM));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return isWide;
}
