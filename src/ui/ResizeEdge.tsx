import type { KeyboardEvent } from "react";
import styles from "./ResizeEdge.module.css";
import { useDrag } from "./useDrag.ts";
import type { useSize } from "./useSize.ts";

const KEY_STEP = 20;

/** Which way to drag for more. */
const DIRECTIONS = {
  right: { of: "vertical", more: "ArrowRight", less: "ArrowLeft", by: (dx: number) => dx },
  left: { of: "vertical", more: "ArrowLeft", less: "ArrowRight", by: (dx: number) => -dx },
  up: { of: "horizontal", more: "ArrowUp", less: "ArrowDown", by: (_: number, dy: number) => -dy },
} as const;

interface ResizeEdgeProps extends ReturnType<typeof useSize> {
  label: string;
  grows: keyof typeof DIRECTIONS;
  min: number;
  max: number;
}

/** An edge that changes a size, by dragging it or with the arrow keys. */
export function ResizeEdge({ label, grows, min, max, size, setSize, keep }: ResizeEdgeProps) {
  const { of, more, less, by } = DIRECTIONS[grows];
  const within = (to: number) => Math.round(Math.max(min, Math.min(max, to)));
  const drag = useDrag({
    start: () => size,
    moved: (start, dx, dy) => within(start + by(dx, dy)),
    onMove: setSize,
    onEnd: keep,
  });
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== more && e.key !== less) return;
    e.preventDefault();
    const next = within(size + (e.key === more ? KEY_STEP : -KEY_STEP));
    setSize(next);
    keep(next);
  };
  return (
    <div
      className={styles.edge}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- an hr can't be dragged
      role="separator"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a separator that moves takes keys
      tabIndex={0}
      aria-label={label}
      aria-orientation={of}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={size}
      title="Drag to resize"
      onKeyDown={onKeyDown}
      {...drag}
    />
  );
}
