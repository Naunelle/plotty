import type { KeyboardEvent } from "react";
import { TEXT_LIST_WIDTH } from "../../storage/settings.ts";
import { useDrag } from "../../ui/useDrag.ts";
import styles from "./TextView.module.css";
import type { useListWidth } from "./useListWidth.ts";

const { min, max } = TEXT_LIST_WIDTH;
const KEY_STEP = 20;
const STEPS: Record<string, number> = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP };

const within = (width: number) => Math.round(Math.max(min, Math.min(max, width)));

/** The edge between the list and the page, which can be dragged or moved with the arrow keys. */
export function ColumnEdge({ width, setWidth, keep }: ReturnType<typeof useListWidth>) {
  const drag = useDrag({
    start: () => width,
    moved: (start, dx) => within(start + dx),
    onMove: setWidth,
    onEnd: keep,
  });
  const onKeyDown = (e: KeyboardEvent) => {
    const step = STEPS[e.key];
    if (!step) return;
    e.preventDefault();
    setWidth(within(width + step));
    keep(within(width + step));
  };
  return (
    <div
      className={styles.edge}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an hr can't be dragged
      role="separator"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a separator that moves takes keys
      tabIndex={0}
      aria-label="Width of the list"
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={width}
      title="Drag to resize"
      onKeyDown={onKeyDown}
      {...drag}
    />
  );
}
