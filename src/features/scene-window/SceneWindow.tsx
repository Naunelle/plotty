import type { CSSProperties } from "react";
import type { Card } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { DeleteButton } from "../../ui/DeleteButton.tsx";
import { useDrag } from "../../ui/useDrag.ts";
import { screenSize, useScreenSize } from "../../ui/useScreenSize.ts";
import { resizedBox, shownBox } from "../../ui/windowBox.ts";
import { MoveButtons } from "../scene-fields/MoveButtons.tsx";
import { ColourButton, MajorStar, PlacedSelect, TitleField } from "../scene-fields/SceneHead.tsx";
import { PassageNoteList, SummaryField } from "../scene-fields/SceneNotes.tsx";
import { SceneThreads } from "../scene-fields/SceneThreads.tsx";
import { WordsField } from "../scene-fields/WordsField.tsx";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneWindow.module.css";

/** The colours of the window while there is no scene in it. */
const EMPTY = { "--own": "var(--tool-on-bg)", "--own-edge": "var(--tool-on-edge)" };

/** Edits the scene in focus, in a window that looks like an index card. */
export function SceneWindow() {
  const { sceneWindow, focus } = useWorkspace();
  const screen = useScreenSize();
  const coloursOf = useShownColours();
  const { scene } = focus;
  const shown = shownBox(sceneWindow.box, screen);

  const { setBox, keepBox } = sceneWindow;
  const move = useDrag({
    start: () => ({ ...sceneWindow.box, x: shown.x, y: shown.y }),
    moved: (box, dx, dy) => {
      const { x, y } = shownBox({ ...box, x: box.x + dx, y: box.y + dy }, screenSize());
      return { ...box, x, y };
    },
    onMove: setBox,
    onEnd: keepBox,
  });
  const resize = useDrag({
    start: () => shown,
    moved: (box, w, h) => resizedBox(box, { w, h }, screenSize()),
    onMove: setBox,
    onEnd: keepBox,
  });
  const resizeHeight = useDrag({
    start: () => shown,
    moved: (box, _across, h) => resizedBox(box, { w: 0, h }, screenSize()),
    onMove: setBox,
    onEnd: keepBox,
  });

  const place: CSSProperties = { left: shown.x, top: shown.y, width: shown.w, height: shown.h };
  return (
    <section
      className={styles.window}
      aria-label="Edit scene"
      style={{ ...place, ...EMPTY, ...(scene && coloursOf(scene)) }}
    >
      <WindowTab scene={scene} handle={move} />
      <div className={styles.card}>
        <div className={styles.bar} {...move}>
          <Button
            title="Close this panel"
            aria-label="Close this panel"
            onClick={sceneWindow.close}
          >
            ×
          </Button>
        </div>
        {scene ? (
          <SceneEditor card={scene} />
        ) : (
          <p className={styles.hint}>
            Click a scene to edit it here. The panel follows the scene you click.
          </p>
        )}
        <div className={styles.hole} title="Drag to resize" {...resizeHeight} />
        <div className={styles.corner} title="Drag to resize" {...resize}>
          ◢
        </div>
      </div>
    </section>
  );
}

/** Says where the scene is in the story. */
function WindowTab({ scene, handle }: { scene: Card | null; handle: object }) {
  const { chapters } = useStory();
  const chapter = chapters.findIndex((ch) => ch.id === scene?.chapterId) + 1;
  return (
    <div className={styles.tab} {...handle}>
      {scene && !scene.act ? "Unplaced" : "Scene"}
      {chapter > 0 && ` / ch ${chapter}`}
    </div>
  );
}

function SceneEditor({ card }: { card: Card }) {
  const project = useProject();
  const { cards } = useStory();
  const { sceneWindow } = useWorkspace();
  const at = cards.findIndex((c) => c.id === card.id);
  return (
    <div className={styles.editor}>
      <div className={styles.head}>
        <MajorStar card={card} />
        <TitleField card={card} />
        <ColourButton card={card} />
      </div>
      <div className={styles.row}>
        <PlacedSelect card={card} />
        <WordsField card={card} />
        <MoveButtons
          canMove={{ earlier: at > 0, later: at < cards.length - 1 }}
          onMove={(direction) => project.update((s) => s.moves.nudge(card.id, direction))}
        />
        <span className={styles.delete}>
          <DeleteButton
            label="Delete this card"
            onDelete={() => {
              project.update((s) => s.scenes.delete([card.id]));
              sceneWindow.close();
            }}
          />
        </span>
      </div>
      <SummaryField card={card} kind="paper" />
      <div className={styles.links}>
        <SceneThreads card={card} />
        <PassageNoteList card={card} />
      </div>
    </div>
  );
}
