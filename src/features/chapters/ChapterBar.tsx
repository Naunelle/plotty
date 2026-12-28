import { useState } from "react";
import { scopeWithout } from "../../model/cards.ts";
import { uid } from "../../model/id.ts";
import type { Chapter } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { NameInput } from "../../ui/NameInput.tsx";
import styles from "./ChapterBar.module.css";
import { ChapterTabs } from "./ChapterTabs.tsx";
import { DeleteChapterDialog } from "./DeleteChapterDialog.tsx";
import { PartPills } from "./PartPills.tsx";
import { useChapterSelection, type ScopeState } from "./useChapterSelection.ts";

interface ChapterBarProps extends ScopeState {
  onDownload: () => void;
}

/** Chooses which chapters every view shows. */
export function ChapterBar({ scope, setScope, onDownload }: ChapterBarProps) {
  const project = useProject();
  const { chapters, cards } = useStory();
  const [isAdding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<Chapter | null>(null);
  const selection = useChapterSelection(
    chapters.map((c) => c.id),
    { scope, setScope },
  );
  const showAll = () => selection.choose([]);

  return (
    <nav className={styles.bar} aria-label="Chapters">
      <HelpNote>
        Chooses what every view shows: "All" for the whole story, one chapter, or several.
        Shift-click a second chapter tab to select a range, or Cmd/Ctrl-click to add or remove one.
        A Part is a named group of chapters: select the chapters, then click "+ Part". Drag a
        chapter tab to reorder it, double-click to rename it, and use the × that appears on hover to
        delete it.
      </HelpNote>
      <div className={styles.row}>
        <span className={styles.label}>Chapter:</span>
        <ChapterTabs
          scope={scope}
          onShowAll={showAll}
          onClick={selection.click}
          onDelete={setDeleting}
        />
        {isAdding ? (
          <NameInput
            label="New chapter title"
            placeholder="Chapter title..."
            onName={(title) => project.update((s) => s.chapters.add({ id: uid(), title }))}
            onDone={() => setAdding(false)}
          />
        ) : (
          <button
            type="button"
            className={styles.add}
            aria-label="Add chapter"
            title="Add chapter"
            onClick={() => setAdding(true)}
          >
            +
          </button>
        )}
        <PartPills scope={scope} onShowAll={showAll} onChoose={selection.choose} />
      </div>
      {deleting && (
        <DeleteChapterDialog
          chapter={deleting}
          cards={cards}
          onDownload={onDownload}
          onClose={() => setDeleting(null)}
          onDelete={() => {
            project.update((story) => story.chapters.delete(deleting.id));
            setScope(scopeWithout(scope, deleting.id));
            setDeleting(null);
          }}
        />
      )}
    </nav>
  );
}
