import { useState } from "react";
import { Story } from "../../model/story.ts";
import { scenesWithRef, sharedNames } from "../../model/tagScan.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { TagChip } from "../tags/TagChip.tsx";
import { Reference } from "./Reference.tsx";
import type { TabProps } from "./TagLibrary.tsx";
import styles from "./TagLibrary.module.css";

/** Words that could mean several tags, and what is done with them. */
export function References({ found, onOpenTag }: TabProps) {
  const project = useProject();
  const story = useStory();
  const { tags, tagReferences } = new Story(story);
  const open = tagReferences.open();
  const dismissed = tagReferences.dismissed();
  const shared = sharedNames(found.scan, found.sceneIds);
  return (
    <section className={styles.pane} aria-label="By reference">
      <p className={styles.about}>
        References like “the girl” or “her” could mean more than one tag, so they are never tagged
        automatically.
      </p>
      <NewReference />
      {!open.length && !shared.length && <p className={styles.none}>No references yet.</p>}
      {open.map((reference) => (
        <Reference
          key={reference.text}
          reference={reference}
          places={found.places}
          sceneIds={scenesWithRef(found.scan, reference.text, found.sceneIds)}
        />
      ))}
      {shared.length > 0 && (
        <>
          <h4>Names shared by more than one tag</h4>
          <ul className={styles.scenes} aria-label="Shared names">
            {shared.map(({ text, tagIds, sceneIds }) => (
              <li key={text}>
                <b className={styles.word}>“{text}”</b>
                <small className={styles.count}>
                  {sceneIds.length} scene{sceneIds.length === 1 ? "" : "s"}
                </small>
                {tagIds.map((id) => {
                  const tag = tags.find(id);
                  return (
                    tag && (
                      <button
                        key={id}
                        type="button"
                        className={styles.toTag}
                        title="Open this tag to change its names"
                        onClick={() => onOpenTag(id)}
                      >
                        <TagChip tag={tag} />
                      </button>
                    )
                  );
                })}
                <small>Not tagged automatically. Remove the duplicate alias to fix.</small>
              </li>
            ))}
          </ul>
        </>
      )}
      {dismissed.length > 0 && (
        <details className={styles.dismissed}>
          <summary>Dismissed words ({dismissed.length})</summary>
          <ul className={styles.row} aria-label="Dismissed words">
            {dismissed.map(({ text }) => (
              <li key={text} className={styles.alias}>
                {text}
                <Button
                  kind="link"
                  aria-label={`Restore ${text}`}
                  onClick={() => project.update((s) => s.tagReferences.remove(text))}
                >
                  Restore
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

function NewReference() {
  const project = useProject();
  const [text, setText] = useState("");
  return (
    <form
      className={styles.row}
      onSubmit={(e) => {
        e.preventDefault();
        project.update((s) => s.tagReferences.set({ text, mode: "review" }));
        setText("");
      }}
    >
      <input
        className={styles.field}
        aria-label="New reference"
        placeholder="Add a reference, e.g. the girl"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <Button onClick={(e) => e.currentTarget.form?.requestSubmit()}>Add</Button>
    </form>
  );
}
