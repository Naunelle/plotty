import { useEffect, useMemo, useRef, type PointerEvent } from "react";
import { decodeInk } from "../../model/ideas.ts";
import type { InkStroke } from "../../model/types.ts";
import { useLook } from "../../theme/looks.ts";
import { drawInk, INK_SIZE } from "./drawInk.ts";
import styles from "./SketchPanel.module.css";

/** Points nearer than this to the last one are left out. */
const LEAST_UNITS = 3;

interface SketchPadProps {
  ink: string;
  /** What a stroke is drawn with. */
  pen: Pick<InkStroke, "k" | "c" | "w">;
  fingerDraws: boolean;
  onStroke: (stroke: InkStroke) => void;
}

/** Draws with a pen or a mouse, and with a finger if that is asked for. */
export function SketchPad({ ink, pen, fingerDraws, onStroke }: SketchPadProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  /** The stroke that is being drawn, and the pointer that draws it. */
  const live = useRef<{ stroke: InkStroke; pointer: number } | null>(null);
  const { inks } = useLook();
  const strokes = useMemo(() => decodeInk(ink), [ink]);

  const paint = () =>
    drawInk(canvas.current, live.current ? [...strokes, live.current.stroke] : strokes, inks);
  useEffect(() => drawInk(canvas.current, strokes, inks), [strokes, inks]);

  const pointAt = (e: PointerEvent): [number, number] => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    return [
      Math.round(((e.clientX - left) * INK_SIZE.w) / width),
      Math.round(((e.clientY - top) * INK_SIZE.h) / height),
    ];
  };
  const end = (e: PointerEvent) => {
    if (live.current?.pointer !== e.pointerId) return;
    const { stroke } = live.current;
    live.current = null;
    onStroke(stroke);
    // A stroke that wasn't kept doesn't change the ink, so it has to be taken off here.
    paint();
  };

  return (
    <canvas
      ref={canvas}
      className={styles.pad}
      aria-label="Sketch"
      width={INK_SIZE.w}
      height={INK_SIZE.h}
      data-finger-draws={fingerDraws}
      onPointerDown={(e) => {
        if (live.current || e.button !== 0) return;
        if (e.pointerType === "touch" && !fingerDraws) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        const press = e.pointerType === "pen" && e.pressure ? 0.6 + e.pressure : 1;
        const stroke = { ...pen, w: pen.w * press, p: [pointAt(e)] };
        live.current = { stroke, pointer: e.pointerId };
        paint();
      }}
      onPointerMove={(e) => {
        if (live.current?.pointer !== e.pointerId) return;
        const { p } = live.current.stroke;
        const [x, y] = pointAt(e);
        const [lastX, lastY] = p[p.length - 1];
        if (Math.abs(x - lastX) + Math.abs(y - lastY) < LEAST_UNITS) return;
        p.push([x, y]);
        paint();
      }}
      onPointerUp={end}
      onPointerCancel={end}
    />
  );
}
