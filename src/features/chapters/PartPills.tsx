import { useState } from "react";
import { scopeIds } from "../../model/cards.ts";
import { draftToText } from "../../model/drafts.ts";
import { uid } from "../../model/id.ts";
import type { ChapterScope, Part } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import { NameInput } from "../../ui/NameInput.tsx";
import styles from "./ChapterBar.module.css";
import { isSameSet } from "./selection.ts";

interface PartPillsProps {
  scope: ChapterScope;
  onShowAll: () => void;
  onChoose: (chapterIds: string[]) => void;
}

/** Why a part can or can't be made from the chosen chapters. */
function addHint(chosen: string[], isTaken: boolean): string {
  if (chosen.length === 0)
    return "Select some chapters first (Shift-click a second tab for a range)";
  return isTaken
    ? "Some of these chapters are already in a Part"
    : "Save the selected chapters as a named Part";
}

export function PartPills({ scope, onShowAll, onChoose }: PartPillsProps) {
  const project = useProject();
  const { chapters, parts = [], partNotes = {} } = useStory();
  const [renaming, setRenaming] = useState<string | null>(null);
  const [isAdding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<Part | null>(null);

  const ids = chapters.map((c) => c.id);
  const chosen = ids.filter((id) => scopeIds(scope)?.includes(id));
  const isTaken = parts.some((p) => p.chapterIds.some((id) => chosen.includes(id)));

  const remove = (part: Part) => {
    project.update((story) => story.parts.delete(part.id));
    setRemoving(null);
  };
  const hasNote = (part: Part) => draftToText(partNotes[part.id] ?? "").trim() !== "";
  const numbersOf = (part: Part) =>
    ids.flatMap((id, i) => (part.chapterIds.includes(id) ? [i + 1] : [])).join(", ");

  return (
    <div className={styles.parts}>
      <span className={styles.label}>Parts:</span>
      <button
        type="button"
        className={styles.pillName}
        aria-pressed={scopeIds(scope) === null}
        title="Show every chapter"
        onClick={onShowAll}
      >
        Whole book
      </button>
      {parts.map((part) =>
        renaming === part.id ? (
          <NameInput
            key={part.id}
            label="Part name"
            initial={part.name}
            onName={(name) => project.update((story) => story.parts.rename(part.id, name))}
            onDone={() => setRenaming(null)}
          />
        ) : (
          <span key={part.id} className={styles.pill}>
            <button
              type="button"
              className={styles.pillName}
              aria-pressed={isSameSet(part.chapterIds, chosen)}
              title={`Chapters ${numbersOf(part)}. Click to show them. Double-click to rename.`}
              onClick={() => onChoose(ids.filter((id) => part.chapterIds.includes(id)))}
              onDoubleClick={() => setRenaming(part.id)}
            >
              {part.name}
            </button>
            <button
              type="button"
              className={styles.delete}
              aria-label={`Remove ${part.name}`}
              title="Remove this Part (the chapters and scenes are kept)"
              onClick={() => (hasNote(part) ? setRemoving(part) : remove(part))}
            >
              ×
            </button>
          </span>
        ),
      )}
      {isAdding ? (
        <NameInput
          label="New part name"
          placeholder="Part name..."
          onName={(name) =>
            project.update((s) => s.parts.add({ id: uid(), name, chapterIds: chosen }))
          }
          onDone={() => setAdding(false)}
        />
      ) : (
        <button
          type="button"
          className={styles.addPart}
          disabled={chosen.length === 0 || isTaken}
          title={addHint(chosen, isTaken)}
          onClick={() => setAdding(true)}
        >
          + Part
        </button>
      )}
      {removing && (
        <Dialog
          title={`Remove “${removing.name}”?`}
          onClose={() => setRemoving(null)}
          actions={
            <>
              <Button onClick={() => setRemoving(null)}>Cancel</Button>
              <Button kind="danger" onClick={() => remove(removing)}>
                Remove Part
              </Button>
            </>
          }
        >
          <p>This also removes its Jotter note. The chapters and scenes are kept.</p>
        </Dialog>
      )}
    </div>
  );
}
