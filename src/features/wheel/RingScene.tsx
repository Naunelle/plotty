import { STICKER_BY, stickersOf } from "../../model/stickers.ts";
import { stampPoint, type Wedge } from "../../model/wheel.ts";
import { useProject } from "../../state/useProject.ts";
import { useStampColours } from "../stamps/useStampColours.ts";
import { SceneLabel } from "./SceneLabel.tsx";
import styles from "./Wheel.module.css";
import { WheelScene, type WheelSceneProps } from "./WheelScene.tsx";

const TITLE_RADIUS = 319;
const STAMPS_SHOWN = 3;

interface RingProps {
  rotation: number;
}

/** A placed scene. It is inside the group that turns, so only what stays upright needs the rotation. */
export function RingScene({ rotation, ...scene }: WheelSceneProps & RingProps) {
  const { wedge } = scene;
  return (
    <WheelScene {...scene}>
      <SceneLabel
        wedge={wedge}
        radius={TITLE_RADIUS}
        angle={(wedge.start + wedge.end) / 2}
        rotation={rotation}
      />
      <RingStamps wedge={wedge} rotation={rotation} />
    </WheelScene>
  );
}

function RingStamps({ wedge, rotation }: RingProps & { wedge: Wedge }) {
  const project = useProject();
  const coloursOf = useStampColours();
  const stamps = stickersOf(wedge.card);
  const left = stamps.length - STAMPS_SHOWN;
  const place = (n: number) => {
    const { x, y } = stampPoint(wedge, n, rotation);
    return `translate(${x} ${y}) rotate(${-rotation})`;
  };
  return (
    <>
      {stamps.slice(0, STAMPS_SHOWN).map(({ k, l }, n) => {
        const type = STICKER_BY[k];
        return (
          <g
            key={k}
            className={styles.stamp}
            data-stamp={k}
            style={coloursOf(type)}
            transform={place(n)}
            onDoubleClick={(e) => {
              e.stopPropagation();
              project.update((s) =>
                s.scenes.change([wedge.card.id], ({ stickers }) => stickers.remove(k)),
              );
            }}
          >
            <title>{`${l ? `${l}. ` : ""}Double-click to remove this stamp`}</title>
            <circle r="8.5" />
            <text fontSize="11">{type.g}</text>
          </g>
        );
      })}
      {left > 0 && (
        <text className={styles.moreStamps} transform={place(STAMPS_SHOWN)} fontSize="11">
          +{left}
        </text>
      )}
    </>
  );
}
