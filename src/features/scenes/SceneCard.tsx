import type { Card } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { DeleteButton } from "../../ui/DeleteButton.tsx";
import { MoveButtons } from "../scene-fields/MoveButtons.tsx";
import { ColourButton, MajorStar, PlacedSelect, TitleField } from "../scene-fields/SceneHead.tsx";
import { JotterField, PassageNoteList, SummaryField } from "../scene-fields/SceneNotes.tsx";
import { SceneThreads } from "../scene-fields/SceneThreads.tsx";
import { WordsField } from "../scene-fields/WordsField.tsx";
import { StampBadges } from "../stamps/StampBadges.tsx";
import { StampMenu } from "../stamps/StampMenu.tsx";
import { SceneTags } from "../tags/SceneTags.tsx";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneCards.module.css";
import { useDragContext } from "./useSceneDrag.ts";

interface SceneCardProps {
  card: Card;
  /** The scenes shown next to it, which the arrows swap it with. */
  before?: Card;
  after?: Card;
  chapter?: string;
}

export function SceneCard({ card, before, after, chapter }: SceneCardProps) {
  const project = useProject();
  const drag = useDragContext();
  const { filters } = useWorkspace();
  const targetFor = useSceneTarget();
  const coloursOf = useShownColours();
  return (
    <article
      className={styles.place}
      aria-label={card.title || "Untitled"}
      data-dimmed={filters.dims(card)}
      {...targetFor(card.id)}
      {...drag.scene(card)}
    >
      <span
        className={styles.grip}
        title="Drag to place or move this scene"
        {...drag.handle(card.id)}
      >
        ⠿
      </span>
      {chapter && <p className={styles.chapter}>{chapter}</p>}
      <div className={styles.card} style={coloursOf(card)}>
        <div className={styles.head}>
          <PlacedSelect card={card} />
          <MajorStar card={card} />
          <TitleField card={card} />
          <ColourButton card={card} />
          <MoveButtons
            canMove={{ earlier: !!before, later: !!after }}
            onMove={(direction) => {
              const other = direction < 0 ? before : after;
              if (other) project.update((s) => s.moves.swap(card.id, other.id));
            }}
          />
        </div>
        <SummaryField card={card} kind="box" />
        <div className={styles.row}>
          <WordsField card={card} />
          <span className={styles.stamps}>
            <StampBadges card={card} />
            <StampMenu card={card} />
          </span>
        </div>
        <SceneThreads card={card} />
        <JotterField card={card} />
        <PassageNoteList card={card} />
        <div>
          <DeleteButton
            label="Delete this card"
            onDelete={() => project.update((s) => s.scenes.delete([card.id]))}
          />
        </div>
      </div>
      <SceneTags card={card} />
    </article>
  );
}
