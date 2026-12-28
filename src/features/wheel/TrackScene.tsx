import { SceneLabel } from "./SceneLabel.tsx";
import { WheelScene, type WheelSceneProps } from "./WheelScene.tsx";

const TITLE_RADIUS = 501;

/** An unplaced scene, on the outer track. The track doesn't turn with the ring. */
export function TrackScene(scene: WheelSceneProps) {
  const { wedge } = scene;
  return (
    <WheelScene {...scene}>
      <SceneLabel
        wedge={wedge}
        radius={TITLE_RADIUS}
        angle={(wedge.start + wedge.end) / 2 + 90}
        rotation={0}
      />
    </WheelScene>
  );
}
