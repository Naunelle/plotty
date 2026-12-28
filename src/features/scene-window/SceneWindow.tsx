import type { Card } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { DeleteButton } from "../../ui/DeleteButton.tsx";
import { useBoxDrags } from "../../ui/useBoxDrags.ts";
import { MoveButtons } from "../scene-fields/MoveButtons.tsx";
import { ColourButton, MajorStar, PlacedSelect, TitleField } from "../scene-fields/SceneHead.tsx";
import { PassageNoteList, SummaryField } from "../scene-fields/SceneNotes.tsx";
import { SceneThreads } from "../scene-fields/SceneThreads.tsx";
import { WordsField } from "../scene-fields/WordsField.tsx";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneWindow.module.css";

const LIMITS = { w: { min: 320, max: 1000 }, h: { min: 160, max: 1000 } };

/** The colours of the window while there is no scene in it. */
const EMPTY = { "--own": "var(--tool-on-bg)", "--own-edge": "var(--tool-on-edge)" };

/** Edits the scene in focus, in a window that looks like an index card. */
export function SceneWindow() {
  const { sceneWindow, focus } = useWorkspace();
  const coloursOf = useShownColours();
  const { scene } = focus;
  const { place, move, resize, resizeHeight } = useBoxDrags(sceneWindow, LIMITS);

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
