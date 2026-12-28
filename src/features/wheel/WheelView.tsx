import { useState, type PointerEvent } from "react";
import { sector, wheelLayout } from "../../model/wheel.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { ContextMenu } from "../../ui/ContextMenu.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { ClickGuide } from "../scenes/ClickGuide.tsx";
import { useSceneSelection } from "../scenes/useSceneSelection.ts";
import { TagFilterNote } from "../tags/TagFilterNote.tsx";
import type { ViewProps } from "../views/views.ts";
import { Hub } from "./Hub.tsx";
import { RingScene } from "./RingScene.tsx";
import { SceneDetails } from "./SceneDetails.tsx";
import { TrackScene } from "./TrackScene.tsx";
import { useWheelKeys } from "./useWheelKeys.ts";
import styles from "./Wheel.module.css";

/** The story as a ring of scenes, with the unplaced ones on a track around it. */
export function WheelView({ scope }: ViewProps) {
  const story = useStory();
  const wedges = wheelLayout(story, scope);
  const cards = wedges.map((w) => w.card);
  const ring = wedges.filter((w) => w.card.act);
  const track = wedges.filter((w) => !w.card.act);
  const scenes = useSceneSelection(cards);
  const details = useWheelKeys(
    ring.map((w) => w.card),
    scenes,
  );
  const [rotation, setRotation] = useState(0);
  const turned = `rotate(${rotation})`;
  const clearOnEmptySpace = (e: PointerEvent) => {
    if (e.target instanceof Element && e.target.closest("[data-scene]")) return;
    scenes.clear();
    details.closeAll();
  };
  const selected = wedges.filter((w) => scenes.has(w.card.id));

  return (
    <section aria-label="Wheel" className={styles.view}>
      <TagFilterNote />
      <ClickGuide />
      <HelpNote>
        Placed scenes go round the wheel in story order, and scenes that are not placed sit in the
        outer track. Point at a scene to see its details. Space keeps the details of the selected
        scenes open, and Left and Right go from scene to scene. Rotate turns the wheel without
        moving scenes relative to each other.
      </HelpNote>
      <div className={styles.bar}>
        <label>
          Rotate{" "}
          <input
            type="range"
            min="0"
            max="360"
            value={rotation}
            onChange={(e) => setRotation(Number(e.target.value))}
          />
        </label>
        <Button onClick={() => setRotation(0)}>Reset</Button>
      </div>
      <div className={styles.canvas}>
        <svg
          viewBox="-550 -550 1100 1100"
          aria-label="Story wheel"
          onPointerDown={clearOnEmptySpace}
        >
          <circle className={styles.track} r="501" />
          <g transform={turned}>
            <Sections />
          </g>
          <Hub rotation={rotation} />
          <g transform={turned}>
            {ring.map((wedge) => (
              <RingScene
                key={wedge.card.id}
                wedge={wedge}
                scenes={scenes}
                onHover={details.hover}
                rotation={rotation}
              />
            ))}
          </g>
          {track.map((wedge) => (
            <TrackScene key={wedge.card.id} wedge={wedge} scenes={scenes} onHover={details.hover} />
          ))}
          {/* Last, so that no neighbour covers an outline. */}
          {selected.map((wedge) => (
            <path
              key={wedge.card.id}
              className={styles.outline}
              d={sector(wedge)}
              transform={wedge.card.act ? turned : undefined}
            />
          ))}
        </svg>
        <SceneDetails
          cards={cards.filter((c) => details.shows(c.id))}
          pinned={details.pinned}
          onUnpin={details.unpin}
        />
      </div>
      {scenes.menu && (
        <ContextMenu
          {...scenes.menu}
          label="Scene menu"
          items={[...scenes.items.open, ...scenes.items.unplace, ...scenes.items.remove]}
        />
      )}
    </section>
  );
}

/** The empty ring and its eight sections. */
function Sections() {
  return (
    <g className={styles.sections}>
      <circle r="190" />
      <circle r="460" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} d="M190 0H460" transform={`rotate(${i * 45})`} />
      ))}
    </g>
  );
}
