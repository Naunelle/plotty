import type { Card } from "../../model/types.ts";
import { TitleField } from "../scene-fields/SceneHead.tsx";
import { StampBadges } from "../stamps/StampBadges.tsx";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Overview.module.css";
import { SelectButton } from "./SelectButton.tsx";
import type { SceneDrag } from "./useSceneDrag.ts";
import type { SceneSelection } from "./useSceneSelection.ts";

interface OverviewCardProps {
  card: Card;
  /** Named where the column doesn't say it. */
  chapter?: string;
  drag: SceneDrag;
  selection: SceneSelection;
  onOpen: () => void;
}

/** Typing in the title doesn't select or open the scene. */
const KEEP_CLICKS = {
  onClick: (e: { stopPropagation: () => void }) => e.stopPropagation(),
  onDoubleClick: (e: { stopPropagation: () => void }) => e.stopPropagation(),
};

export function OverviewCard({ card, chapter, drag, selection, onOpen }: OverviewCardProps) {
  const { filters } = useWorkspace();
  const targetFor = useSceneTarget();
  const coloursOf = useShownColours();
  return (
    <div
      className={styles.card}
      data-dimmed={filters.dims(card)}
      style={coloursOf(card)}
      {...targetFor(card.id)}
      {...selection.propsFor(card.id)}
      {...drag.scene(card)}
      onDoubleClick={onOpen}
    >
      {chapter && (
        <p className={styles.chapter} title={chapter}>
          {chapter}
        </p>
      )}
      <SelectButton title={card.title} isSelected={selection.has(card.id)} />
      <div className={styles.cardTitle}>
        <span className={styles.grip} title="Drag to move" {...drag.handle(card.id)}>
          ⋮⋮
        </span>
        <span className={styles.titlePlace} title={card.title} {...KEEP_CLICKS}>
          <TitleField card={card} />
        </span>
      </div>
      <StampBadges card={card} />
    </div>
  );
}
