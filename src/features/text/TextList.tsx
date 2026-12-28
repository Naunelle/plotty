import { useEffect, useRef } from "react";
import { draftWords } from "../../model/drafts.ts";
import type { Card } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { Button } from "../../ui/Button.tsx";
import { TitleField } from "../scene-fields/SceneHead.tsx";
import { SelectButton } from "../scenes/SelectButton.tsx";
import { useChapterColour } from "../workspace/useChapterColour.ts";
import { scrollDown, useSceneDrag, type SceneDrag } from "../scenes/useSceneDrag.ts";
import { StampBadges } from "../stamps/StampBadges.tsx";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./TextList.module.css";
import type { TextRows } from "./useTextRows.ts";

interface TextListProps {
  rows: TextRows;
  width: number;
  onAdd: (chapterId: string) => void;
}

/** Every scene under its chapter. The ones that are chosen are open on the page. */
export function TextList({ rows, width, onAdd }: TextListProps) {
  const { groups, folds, current } = rows;
  const list = useRef<HTMLElement>(null);
  const drag = useSceneDrag();
  const colourOf = useChapterColour();
  const currentId = current?.id;

  useEffect(() => {
    if (!currentId) return;
    list.current
      ?.querySelector(`[data-scene="${CSS.escape(currentId)}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [currentId]);

  return (
    <section
      ref={list}
      className={styles.list}
      style={{ width }}
      aria-label="Scenes"
      onDragOverCapture={(e) => drag.isDragging && scrollDown(e)}
    >
      <div className={styles.foldAll}>
        <Button
          kind="link"
          title="Tuck every chapter away so only the chapter headers show"
          onClick={() => folds.set(groups.map((g) => g.key))}
        >
          Fold all
        </Button>
        <Button
          kind="link"
          title="Open every chapter to show all its scenes"
          onClick={() => folds.set([])}
        >
          Unfold all
        </Button>
      </div>
      {groups.map(({ key, title, chapterId, scenes }) => {
        const isFolded = folds.has(key);
        return (
          <div key={key}>
            <h2 className={styles.head} style={colourOf(key)}>
              <button
                type="button"
                aria-expanded={!isFolded}
                title={
                  isFolded
                    ? "Click to open this chapter and show its scenes"
                    : "Click to tuck this chapter away"
                }
                onClick={() => folds.toggle(key)}
              >
                {isFolded ? "▸" : "▾"} {title}
                {isFolded && <span className={styles.count}> ({scenes.length})</span>}
              </button>
              {chapterId !== null && (
                <Button
                  title="Add a new scene at the end of this chapter"
                  onClick={() => {
                    folds.open(key);
                    onAdd(chapterId);
                  }}
                >
                  + Add scene
                </Button>
              )}
            </h2>
            {!isFolded &&
              scenes.map((card) => <TextRow key={card.id} card={card} rows={rows} drag={drag} />)}
          </div>
        );
      })}
    </section>
  );
}

interface TextRowProps {
  card: Card;
  rows: TextRows;
  drag: SceneDrag;
}

function TextRow({ card, rows, drag }: TextRowProps) {
  const { sceneWindow, filters } = useWorkspace();
  const targetFor = useSceneTarget();
  const coloursOf = useShownColours();
  const words = draftWords(card.draft);
  return (
    <div
      className={styles.row}
      style={coloursOf(card)}
      title="Click to write this scene's text. Double-click to edit the scene. Drag to move it in the story."
      data-dimmed={filters.dims(card)}
      {...targetFor(card.id)}
      {...drag.scene(card)}
      {...drag.handle(card.id)}
      {...rows.propsFor(card.id)}
      onDoubleClick={() => sceneWindow.open(card.id)}
    >
      <SelectButton title={card.title} isSelected={rows.isOpen(card.id)} />
      <div className={styles.line}>
        {card.id === rows.current?.id ? (
          <EditableTitle card={card} />
        ) : (
          <span className={styles.name}>{card.title || "Untitled"}</span>
        )}
        <span className={styles.words} data-none={!words}>
          {fmtWords(words)}
        </span>
      </div>
      {!card.act && <div className={styles.unplaced}>unplaced</div>}
      <StampBadges card={card} />
    </div>
  );
}

/** Clicks in the title are for typing, not for choosing or opening the scene. */
function EditableTitle({ card }: { card: Card }) {
  const keep = (e: { stopPropagation: () => void }) => e.stopPropagation();
  return (
    <span className={styles.title} role="presentation" onClick={keep} onDoubleClick={keep}>
      <TitleField card={card} />
    </span>
  );
}
