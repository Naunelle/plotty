import { useId, useState } from "react";
import { Story } from "../../model/story.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import type { TabProps } from "./TagLibrary.tsx";
import styles from "./TagLibrary.module.css";
import { useAddTag } from "./useAddTag.ts";

/** Names in the text that belong to no tag yet. */
export function Suggestions({ found, onOpenTag }: TabProps) {
  const project = useProject();
  return (
    <section className={styles.pane} aria-label="Unassigned">
      <p className={styles.about}>
        Capitalised words found in two or more scenes that belong to no tag. Nothing is tagged until
        you choose.
      </p>
      {found.suggestions.length === 0 ? (
        <p className={styles.none}>Nothing to suggest.</p>
      ) : (
        <ul className={styles.scenes} aria-label="Words without a tag">
          {found.suggestions.map(({ text, count }) => (
            <li key={text}>
              <b className={styles.word}>{text}</b>
              <small className={styles.count}>{count} scenes</small>
              <Choices
                text={text}
                onOpenTag={onOpenTag}
                onDismiss={() => project.update((s) => s.tagReferences.set({ text }))}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

interface ChoicesProps {
  text: string;
  onOpenTag: (id: string) => void;
  onDismiss: () => void;
}

type Choice = "new" | "add" | null;

/** Makes a word a tag, or another name for one. */
function Choices({ text, onOpenTag, onDismiss }: ChoicesProps) {
  const project = useProject();
  const story = useStory();
  const [choice, choose] = useState<Choice>(null);
  const { tagLib = [] } = story;
  const cancel = () => choose(null);

  if (choice === "new") return <NewTag text={text} onOpenTag={onOpenTag} onCancel={cancel} />;
  if (choice === "add")
    return (
      <>
        <select
          // oxlint-disable-next-line jsx-a11y/no-autofocus -- it opens in place of the button that was pressed
          autoFocus
          className={styles.select}
          aria-label={`Tag that ${text} is a name of`}
          value=""
          onChange={(e) => {
            const id = e.target.value;
            project.update((s) => s.tags.addAlias(id, text));
            onOpenTag(id);
          }}
        >
          <option value="" disabled>
            Add as an alias of…
          </option>
          {tagLib.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <Button onClick={cancel}>Cancel</Button>
      </>
    );
  return (
    <>
      <Button onClick={() => choose("new")}>New tag…</Button>
      <Button disabled={!tagLib.length} onClick={() => choose("add")}>
        Add to existing…
      </Button>
      <Button title="Stop suggesting this word" onClick={onDismiss}>
        Dismiss
      </Button>
    </>
  );
}

interface NewTagProps {
  text: string;
  onOpenTag: (id: string) => void;
  onCancel: () => void;
}

function NewTag({ text, onOpenTag, onCancel }: NewTagProps) {
  const story = useStory();
  const addTag = useAddTag();
  const typesId = useId();
  const [type, setType] = useState("");
  return (
    <form
      className={styles.row}
      onSubmit={(e) => {
        e.preventDefault();
        const id = addTag(text, type);
        if (id) onOpenTag(id);
      }}
    >
      <input
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- it opens in place of the button that was pressed
        autoFocus
        className={styles.field}
        list={typesId}
        aria-label={`Type of ${text}`}
        placeholder="Type (optional)"
        value={type}
        onChange={(e) => setType(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          // Or it would close the dialog around it too.
          e.preventDefault();
          onCancel();
        }}
      />
      <datalist id={typesId}>
        {new Story(story).tags.types().map((t) => (
          <option key={t}>{t}</option>
        ))}
      </datalist>
      <Button onClick={(e) => e.currentTarget.form?.requestSubmit()}>Create tag</Button>
      <Button onClick={onCancel}>Cancel</Button>
    </form>
  );
}
