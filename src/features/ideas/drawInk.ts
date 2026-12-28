/*
 * Sketches are drawn on a canvas and not as SVG, because an eraser takes away
 * what is under it, which a canvas does by itself.
 */
import type { InkStroke } from "../../model/types.ts";

/** The size of a sketch, in its own units. */
export const INK_SIZE = { w: 620, h: 520 };

const LEAST_WIDTH = 0.6;

function drawStroke(g: CanvasRenderingContext2D, { k, c, w, p }: InkStroke, inks: string[]) {
  const [[x, y], ...rest] = p;
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  g.lineWidth = w;
  g.strokeStyle = inks[c] ?? inks[0];
  if (k === "m") g.globalAlpha = 0.4;
  if (k === "e") g.globalCompositeOperation = "destination-out";
  g.beginPath();
  g.moveTo(x, y);
  for (const [toX, toY] of rest) g.lineTo(toX, toY);
  // A line without length doesn't show, and a tap should make a dot.
  if (!rest.length) g.lineTo(x + 0.1, y);
  g.stroke();
  g.restore();
}

/** Draws a whole sketch, as large as the canvas. */
export function drawInk(canvas: HTMLCanvasElement | null, strokes: InkStroke[], inks: string[]) {
  const g = canvas?.getContext("2d");
  if (!canvas || !g) return;
  const scale = canvas.width / INK_SIZE.w;
  g.clearRect(0, 0, canvas.width, canvas.height);
  g.save();
  g.scale(scale, scale);
  for (const stroke of strokes)
    drawStroke(g, { ...stroke, w: Math.max(LEAST_WIDTH / scale, stroke.w) }, inks);
  g.restore();
}
