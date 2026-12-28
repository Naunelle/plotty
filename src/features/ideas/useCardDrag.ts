import { useRef, useState, type PointerEvent, type RefObject } from "react";
import type { Point } from "../../model/ideaPlaces.ts";
import { placeAt } from "./drops.ts";

/** A smaller move is a click. */
const LEAST_PX = 6;
/** This near to the left or right of the board, a card scrolls it. */
const EDGE_PX = 40;
const SCROLL_PX = 18;

export interface DraggedCard {
  id: string;
  /** Where the card is on the board, and on the screen. */
  at: Point;
  screen: Point;
  /** The place outside the board that it is over. */
  over: string | null;
}

interface CardDragProps {
  scroller: RefObject<HTMLElement | null>;
  onDrop: (dragged: DraggedCard) => void;
}

/** Dragging a card over the board, or out of it. The story changes when the card is dropped. */
export function useCardDrag({ scroller, onDrop }: CardDragProps) {
  const held = useRef<{ from: Point; grip: Point } | null>(null);
  const last = useRef<DraggedCard | null>(null);
  /** The click that follows a drag, or a finger that was held down, isn't meant as one. */
  const endsInClick = useRef(true);
  const [dragged, setDragged] = useState<DraggedCard | null>(null);

  const show = (now: DraggedCard | null) => {
    last.current = now;
    setDragged(now);
  };
  const end = () => {
    held.current = null;
    show(null);
  };
  const scrollNear = ({ clientX, clientY }: PointerEvent) => {
    const box = scroller.current?.getBoundingClientRect();
    if (!box || clientY < box.top || clientY > box.bottom) return;
    const isNear = (edge: number) => Math.abs(clientX - edge) < EDGE_PX;
    const by = isNear(box.left) ? -SCROLL_PX : isNear(box.right) ? SCROLL_PX : 0;
    scroller.current?.scrollBy({ left: by });
  };

  return {
    dragged,
    /** Lets go without changing the story, because the press became something else. */
    cancel: () => {
      endsInClick.current = false;
      end();
    },
    isClick: () => endsInClick.current,
    propsFor: (id: string) => ({
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        endsInClick.current = true;
        if (e.button !== 0) return;
        const { left, top } = e.currentTarget.getBoundingClientRect();
        e.currentTarget.setPointerCapture(e.pointerId);
        held.current = {
          from: { x: e.clientX, y: e.clientY },
          grip: { x: e.clientX - left, y: e.clientY - top },
        };
      },
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        const board = e.currentTarget.parentElement;
        if (!held.current || !board) return;
        const { from, grip } = held.current;
        if (!last.current && Math.hypot(e.clientX - from.x, e.clientY - from.y) < LEAST_PX) return;
        endsInClick.current = false;
        scrollNear(e);
        const { left, top } = board.getBoundingClientRect();
        const screen = { x: e.clientX - grip.x, y: e.clientY - grip.y };
        show({
          id,
          at: { x: screen.x - left, y: screen.y - top },
          screen,
          over: placeAt(e.clientX, e.clientY),
        });
      },
      onPointerUp: () => {
        if (last.current) onDrop(last.current);
        end();
      },
      onPointerCancel: end,
    }),
  };
}

export type CardDrag = ReturnType<typeof useCardDrag>;
