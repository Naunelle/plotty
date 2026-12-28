import { useEffect, useRef, useState } from "react";
import type { Point, Size } from "../../model/ideaPlaces.ts";

const START: Size = { w: 700, h: 420 };

/** The part of the board that can be seen. */
export function useBoardView() {
  const scroller = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(START);
  const [from, setFrom] = useState<Point>({ x: 0, y: 0 });

  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const observer = new ResizeObserver(() =>
      setSize({ w: element.clientWidth, h: element.clientHeight }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return {
    scroller,
    size,
    from,
    onScroll: () => {
      const { scrollLeft: x = 0, scrollTop: y = 0 } = scroller.current ?? {};
      setFrom({ x, y });
    },
    scrollTo: (left: number) => scroller.current?.scrollTo({ left }),
  };
}

export type BoardView = ReturnType<typeof useBoardView>;
