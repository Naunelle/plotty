import { Fragment, useState } from "react";
import { inScope, scopeIds } from "../../model/cards.ts";
import type { Chapter, ChapterScope } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { useLook } from "../../theme/looks.ts";
import { NameInput } from "../../ui/NameInput.tsx";
import styles from "./ChapterBar.module.css";
import { useTabDrag } from "./useTabDrag.ts";

interface ChapterTabsProps {
  scope: ChapterScope;
  onShowAll: () => void;
  onClick: (id: string, keys: { shiftKey: boolean; metaKey: boolean; ctrlKey: boolean }) => void;
  onDelete: (chapter: Chapter) => void;
}

const HOW_TO =
  "Click to show this chapter. Shift-click for a range, Cmd/Ctrl-click to add or remove one. Double-click to rename. Drag to reorder.";

export function ChapterTabs({ scope, onShowAll, onClick, onDelete }: ChapterTabsProps) {
  const project = useProject();
  const { chapters, chapterColors = {} } = useStory();
  const look = useLook();
  const [renaming, setRenaming] = useState<string | null>(null);
  const drag = useTabDrag(
    chapters.map((c) => c.id),
    (from, to) => project.update((story) => story.chapters.move(from, to)),
  );
  const isAll = scopeIds(scope) === null;

  return (
    <div className={styles.tabs}>
      <span className={styles.tab} data-on={isAll}>
        <button type="button" className={styles.name} aria-pressed={isAll} onClick={onShowAll}>
          All
        </button>
      </span>
      {chapters.map((chapter, i) => {
        const isOn = !isAll && inScope(scope, chapter.id);
        const colour = chapterColors[chapter.id];
        return (
          <Fragment key={chapter.id}>
            {drag.landsAt(i) && <span className={styles.landing} />}
            {renaming === chapter.id ? (
              <NameInput
                label="Chapter title"
                initial={chapter.title}
                onName={(name) => project.update((s) => s.chapters.rename(chapter.id, name))}
                onDone={() => setRenaming(null)}
              />
            ) : (
              <span
                className={styles.tab}
                data-on={isOn}
                data-coloured={!!colour}
                data-dragged={drag.dragged === chapter.id}
                style={colour ? look.chapterTab(colour) : undefined}
              >
                <button
                  type="button"
                  className={styles.name}
                  aria-pressed={isOn}
                  title={HOW_TO}
                  onClick={(e) => onClick(chapter.id, e)}
                  onDoubleClick={() => setRenaming(chapter.id)}
                  {...drag.propsFor(chapter.id, i)}
                >
                  {chapter.title || "Untitled chapter"}
                </button>
                {chapters.length > 1 && (
                  <button
                    type="button"
                    className={styles.delete}
                    aria-label={`Delete ${chapter.title || "Untitled chapter"}`}
                    title="Delete this chapter"
                    onClick={() => onDelete(chapter)}
                  >
                    ×
                  </button>
                )}
              </span>
            )}
          </Fragment>
        );
      })}
      {drag.landsAt(chapters.length) && <span className={styles.landing} />}
    </div>
  );
}
