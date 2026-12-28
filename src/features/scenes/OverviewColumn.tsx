import { Fragment } from "react";
import type { SceneGroup } from "../../model/sceneGroups.ts";
import type { Card } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { InsertPoint } from "./InsertPoint.tsx";
import styles from "./Overview.module.css";
import { OverviewCard } from "./OverviewCard.tsx";
import { useChapterColour } from "../workspace/useChapterColour.ts";
import { scrollDown, type SceneDrag } from "./useSceneDrag.ts";
import type { SceneSelection } from "./useSceneSelection.ts";

const countOf = (group: SceneGroup) => group.placed.length + group.unplaced.length;

interface FoldedColumnProps {
  group: SceneGroup;
  drag: SceneDrag;
  onOpen: () => void;
}

export function FoldedColumn({ group, drag, onOpen }: FoldedColumnProps) {
  const project = useProject();
  const colourOf = useChapterColour();
  return (
    <button
      type="button"
      className={styles.folded}
      data-column={group.key}
      aria-expanded="false"
      title={`${group.title} (click to open, or drop a scene here to add it)`}
      style={colourOf(group.key)}
      onClick={onOpen}
      {...drag.zone(group.key, (id) =>
        project.update((s) => s.moves.relocate(id, { act: 1, chapterId: group.chapterId })),
      )}
    >
      <small>▸</small>
      <span className={styles.sideways}>{group.title}</span>
      <small>{countOf(group)}</small>
    </button>
  );
}

interface OpenColumnProps {
  group: SceneGroup;
  drag: SceneDrag;
  selection: SceneSelection;
  onOpenScene: (id: string) => void;
  /** Null when it is the only column. */
  onFold: (() => void) | null;
}

export function OpenColumn({ group, drag, selection, onOpenScene, onFold }: OpenColumnProps) {
  const colourOf = useChapterColour();
  const heading = (
    <>
      <span className={styles.chapterName}>{group.title}</span>
      <small>{countOf(group)}</small>
    </>
  );
  const shared = { group, drag, selection, onOpenScene };
  return (
    <section
      className={styles.column}
      data-column={group.key}
      aria-label={group.title}
      style={colourOf(group.key)}
    >
      <h2 className={styles.heading} title={group.title}>
        {onFold ? (
          <button type="button" aria-expanded="true" onClick={onFold}>
            <small>▾</small>
            {heading}
          </button>
        ) : (
          heading
        )}
      </h2>
      <div className={styles.scroller} onDragOverCapture={(e) => drag.isDragging && scrollDown(e)}>
        <SceneStack {...shared} title="Scenes" act={1} scenes={group.placed} />
        <SceneStack {...shared} title="Unplaced" act={null} scenes={group.unplaced} />
      </div>
    </section>
  );
}

interface SceneStackProps extends Omit<OpenColumnProps, "onFold"> {
  title: string;
  act: number | null;
  scenes: Card[];
}

/** The placed or the unplaced scenes of a chapter. */
function SceneStack({ group, drag, selection, onOpenScene, title, act, scenes }: SceneStackProps) {
  const project = useProject();
  const { chapterId } = group;
  const [first] = scenes;
  return (
    <div
      className={styles.stack}
      data-placed={!!act}
      {...drag.zone(`${group.key} ${title}`, (id) => {
        if (chapterId) project.update((s) => s.moves.append(id, chapterId, act));
      })}
    >
      <h3>{title}</h3>
      <InsertPoint
        chapterId={chapterId}
        act={act}
        insert={(s, card) =>
          first ? s.scenes.insert(card, { beforeId: first.id }) : s.scenes.add(card)
        }
      />
      {scenes.map((card) => (
        <Fragment key={card.id}>
          <OverviewCard
            card={card}
            drag={drag}
            selection={selection}
            onOpen={() => onOpenScene(card.id)}
          />
          <InsertPoint
            chapterId={chapterId}
            act={act}
            insert={(s, added) => s.scenes.insert(added, { afterId: card.id })}
          />
        </Fragment>
      ))}
      {!first && <p className={styles.none}>No cards</p>}
    </div>
  );
}
