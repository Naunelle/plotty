import { labelFor, point, type Wedge } from "../../model/wheel.ts";
import styles from "./Wheel.module.css";

interface SceneLabelProps {
  wedge: Wedge;
  radius: number;
  /** The direction of the text, in the segment's own turn. */
  angle: number;
  rotation: number;
}

/** A scene's title, turned so that it is never upside down on the screen. */
export function SceneLabel({ wedge, radius, angle, rotation }: SceneLabelProps) {
  const { x, y } = point(radius, (wedge.start + wedge.end) / 2);
  const isUpsideDown = point(1, angle + rotation).x < 0;
  const { size, rows } = labelFor(wedge);
  return (
    <g
      className={styles.label}
      data-major={wedge.card.major}
      transform={`translate(${x} ${y}) rotate(${angle + (isUpsideDown ? 180 : 0)})`}
    >
      {rows.map((line, i) => (
        <text key={i} y={(i - (rows.length - 1) / 2) * size * 1.25} fontSize={size}>
          {wedge.card.major && i === 0 ? `★ ${line}` : line}
        </text>
      ))}
    </g>
  );
}
