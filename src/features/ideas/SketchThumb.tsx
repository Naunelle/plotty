import { useEffect, useRef } from "react";
import { decodeInk } from "../../model/ideas.ts";
import { useLook } from "../../theme/looks.ts";
import { drawInk } from "./drawInk.ts";
import styles from "./Ideas.module.css";

/** A small copy of a sketch, for its card. */
export function SketchThumb({ ink }: { ink: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { inks } = useLook();
  useEffect(() => drawInk(canvas.current, decodeInk(ink), inks), [ink, inks]);
  return <canvas ref={canvas} className={styles.thumb} width={124} height={104} aria-hidden />;
}
