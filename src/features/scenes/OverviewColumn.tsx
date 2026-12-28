import { Fragment } from "react";
import type { BoardColumn } from "../../model/boardColumns.ts";
import { useProject } from "../../state/useProject.ts";
import { InsertPoint } from "./InsertPoint.tsx";
import styles from "./Overview.module.css";
import { OverviewCard } from "./OverviewCard.tsx";
import { useChapterColour } from "../workspace/useChapterColour.ts";
import { scrollDown, type SceneDrag } from "./useSceneDrag.ts";
import type { SceneSelection } from "./useSceneSelection.ts";

interface FoldedColumnProps {
  column: BoardColumn;
  drag: SceneDrag;
  onOpen: () => void;
}

export function FoldedColumn({ column, drag, onOpen }: FoldedColumnProps) {
  const project = useProject();
  const colourOf = useChapterColour();
  const { key, title, scenes, act, drop } = column;
  return (
    <button
      type="button"
      className={styles.folded}
      data-column={key}
      data-placed={!!act}
      aria-expanded="false"
      title={`${title} (click to open, or drop a scene here to add it)`}
      style={colourOf(key)}
      onClick={onOpen}
      {...drag.zone(key, (id) => project.update((s) => drop(s, id)))}
    >
      <small>▸</small>
      <span className={styles.sideways}>{title}</span>
      <small>{scenes.length}</small>
    </button>
  );
}

interface OpenColumnProps {
  column: BoardColumn;
  drag: SceneDrag;
  selection: SceneSelection;
  onOpenScene: (id: string) => void;
  /** Null when only one chapter shows. */
  onFold: (() => void) | null;
}

export function OpenColumn({ column, drag, selection, onOpenScene, onFold }: OpenColumnProps) {
  const project = useProject();
  const colourOf = useChapterColour();
  const { key, title, scenes, act, drop } = column;
  const [first] = scenes;
  const heading = (
    <>
      <span className={styles.chapterName}>{title}</span>
      <small>{scenes.length}</small>
    </>
  );
  return (
    <section
      className={styles.column}
      data-column={key}
      data-placed={!!act}
      aria-label={title}
      style={colourOf(key)}
    >
      <h2 className={styles.heading} title={title}>
        {onFold ? (
          <button type="button" aria-expanded="true" onClick={onFold}>
            <small>▾</small>
            {heading}
          </button>
        ) : (
          heading
        )}
      </h2>
      <div
        className={styles.scroller}
        onDragOverCapture={(e) => drag.isDragging && scrollDown(e)}
        {...drag.zone(key, (id) => project.update((s) => drop(s, id)))}
      >
        <InsertPoint
          chapterId={first ? first.chapterId : column.chapterId}
          act={act}
          insert={(s, card) =>
            first ? s.scenes.insert(card, { beforeId: first.id }) : s.scenes.add(card)
          }
        />
        {scenes.map((card) => (
          <Fragment key={card.id}>
            <OverviewCard
              card={card}
              chapter={column.chapterOf?.(card)}
              drag={drag}
              selection={selection}
              onOpen={() => onOpenScene(card.id)}
            />
            <InsertPoint
              chapterId={card.chapterId}
              act={act}
              insert={(s, added) => s.scenes.insert(added, { afterId: card.id })}
            />
          </Fragment>
        ))}
        {!first && <p className={styles.none}>No cards</p>}
      </div>
    </section>
  );
}
