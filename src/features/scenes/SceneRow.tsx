import type { Card } from "../../model/types.ts";
import { StampBadges } from "../stamps/StampBadges.tsx";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneList.module.css";
import { SelectButton } from "./SelectButton.tsx";
import type { SceneDrag } from "./useSceneDrag.ts";
import type { SceneSelection } from "./useSceneSelection.ts";

interface SceneRowProps {
  card: Card;
  chapter?: string;
  drag: SceneDrag;
  selection: SceneSelection;
}

export function SceneRow({ card, chapter, drag, selection }: SceneRowProps) {
  const { sceneWindow } = useWorkspace();
  const targetFor = useSceneTarget();
  const coloursOf = useShownColours();
  return (
    <div
      className={styles.row}
      data-major={card.major}
      style={coloursOf(card)}
      {...targetFor(card.id)}
      {...selection.propsFor(card.id)}
      {...drag.scene(card)}
      {...drag.handle(card.id)}
      onDoubleClick={() => sceneWindow.open(card.id)}
    >
      <SelectButton title={card.title} isSelected={selection.has(card.id)} />
      <span className={styles.dot} />
      <span className={styles.name}>{card.title || "Untitled"}</span>
      <StampBadges card={card} />
      {(chapter || !card.act) && (
        <span className={styles.note} title={chapter}>
          {chapter ?? "Unplaced"}
        </span>
      )}
    </div>
  );
}
