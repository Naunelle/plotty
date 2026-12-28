import { Fragment, type ReactNode } from "react";
import { blankCard, scopeFirst } from "../../model/cards.ts";
import type { Card } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { TagFilterBar } from "../tags/TagFilterBar.tsx";
import type { ViewProps } from "../views/views.ts";
import { useClearable } from "../workspace/useClearable.ts";
import { ChapterSections, type SceneRunProps } from "./ChapterSections.tsx";
import { InsertPoint } from "./InsertPoint.tsx";
import { SceneCard } from "./SceneCard.tsx";
import styles from "./SceneCards.module.css";
import view from "./ScenesView.module.css";
import { DragContext, useSceneDrag } from "./useSceneDrag.ts";

/** Every scene as a card with all its fields. */
export function SceneCards({ scope, switches }: ViewProps & { switches: ReactNode }) {
  const project = useProject();
  const { chapters } = useStory();
  const drag = useSceneDrag();
  const [onlyUnplaced, setOnlyUnplaced] = useClearable(false);
  const add = () =>
    project.update((s) =>
      s.scenes.add(
        blankCard({
          title: "New Card",
          chapterId: scopeFirst(scope) ?? chapters[0]?.id ?? null,
          act: null,
        }),
      ),
    );
  return (
    <DragContext value={drag}>
      <ChapterSections
        label="Scene cards"
        scope={scope}
        drag={drag}
        placed={CardRunWithGaps}
        unplaced={CardRun}
        unplacedInChapter={CardRunWithGaps}
        narrow={{
          shows: (card) => !onlyUnplaced || !card.act,
          tools: (
            <label className={styles.only}>
              <input
                type="checkbox"
                checked={onlyUnplaced}
                onChange={(e) => setOnlyUnplaced(e.target.checked)}
              />
              Show only unplaced
            </label>
          ),
        }}
      >
        <div className={view.switches}>{switches}</div>
        <TagFilterBar scope={scope} />
        <HelpNote>
          Scenes are grouped under their chapter, in story order. Click a chapter header to fold or
          unfold it; the header stays at the top while you scroll through that chapter. When the
          window is wide enough, unplaced scenes wait in their own column on the right, and the two
          columns scroll separately: drag a scene by its dotted grip from the Unplaced column to a
          spot between placed scenes to place it (drop it into a chapter with no placed scenes on
          the dashed strip), or drag a placed scene back to the Unplaced column to unplace it. In a
          narrower window, unplaced scenes sit in a dashed block at the end of each chapter instead.
          Drop a scene onto a folded chapter’s header to add it at the end of that chapter (the
          chapter stays folded). Stamps sit on the Words row of each card; + Stamp adds one. Each
          card’s placeholder prompt (e.g. “What change turns the plot?”) is just a nudge: replace it
          with your own text, or leave it blank.
        </HelpNote>
        <div className={styles.tools}>
          <button type="button" className={styles.new} onClick={add}>
            + New Card
          </button>
        </div>
      </ChapterSections>
    </DragContext>
  );
}

function CardRun({ scenes, chapterOf }: SceneRunProps) {
  return scenes.map((card, at) => (
    <SceneCard
      key={card.id}
      card={card}
      before={scenes[at - 1]}
      after={scenes[at + 1]}
      chapter={chapterOf?.(card)}
    />
  ));
}

/** Has a place for a new scene before, between and after the scenes. */
function CardRunWithGaps({ scenes }: SceneRunProps) {
  const [first] = scenes;
  const gap = (card: Card) => ({ chapterId: card.chapterId, act: card.act ? 1 : null });
  return (
    <>
      <InsertPoint
        {...gap(first)}
        insert={(s, added) => s.scenes.insert(added, { beforeId: first.id })}
      />
      {scenes.map((card, at) => (
        <Fragment key={card.id}>
          <SceneCard card={card} before={scenes[at - 1]} after={scenes[at + 1]} />
          <InsertPoint
            {...gap(card)}
            insert={(s, added) => s.scenes.insert(added, { afterId: card.id })}
          />
        </Fragment>
      ))}
    </>
  );
}
