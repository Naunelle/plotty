import { useId, useState, type KeyboardEvent } from "react";
import { Story } from "../../model/story.ts";
import type { Card } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useTagColour } from "../tags/useTagColour.ts";
import styles from "./Notes.module.css";
import { tagLinksOf } from "./tagLinksOf.ts";

const MOST_SHOWN = 8;
const USUAL_TYPES = ["Character", "Place", "Object"];

interface TagComposerProps {
  card: Card;
  /** The name in the text that the tag is for. */
  anchor: string;
  onClose: () => void;
}

/** Tags the scene with a known tag, or with a new one. */
export function TagComposer({ card, anchor: selected, onClose }: TagComposerProps) {
  const project = useProject();
  const state = useStory();
  const colourOf = useTagColour();
  const typesId = useId();
  const [anchor, setAnchor] = useState(selected);
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const { tagLib = [] } = state;
  const library = new Story(state).tags;
  const used = tagLinksOf(card, tagLib).map(({ tag }) => tag.id);
  const free = library.matching("").filter((tag) => !used.includes(tag.id));
  const found = library.matching(name).filter((tag) => !used.includes(tag.id));
  const exact = library.known(name);
  const isNew = !!name.trim() && !exact;

  const link = (tagId: string) => {
    project.update((s) => s.tagLinks.add(card.id, tagId, anchor ? { anchor } : {}));
    onClose();
  };
  const submit = () => {
    if (exact) {
      if (!used.includes(exact.id)) link(exact.id);
    } else if (isNew) {
      project.update((s) => {
        const { story, tag } = s.tags.add({ name, type });
        return tag ? story.tagLinks.add(card.id, tag.id, anchor ? { anchor } : {}) : story;
      });
      onClose();
    }
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") onClose();
    if (e.key !== "Enter") return;
    e.preventDefault();
    submit();
  };

  return (
    <section className={styles.adding} aria-label="Tag this scene">
      <div className={styles.head}>
        <b>Tag this scene</b>
        <Button aria-label="Cancel" title="Cancel" onClick={onClose}>
          ×
        </Button>
      </div>
      {anchor && (
        <div className={styles.head}>
          <q className={styles.quote} title={anchor}>
            {anchor}
          </q>
          <Button
            aria-label="Tag the whole scene"
            title="Tag the whole scene, without this name"
            onClick={() => setAnchor("")}
          >
            ×
          </Button>
        </div>
      )}
      <input
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- it was opened to type in
        autoFocus
        aria-label="Tag name"
        placeholder="Tag name..."
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className={styles.found}>
        {found.slice(0, MOST_SHOWN).map((tag) => (
          <button
            key={tag.id}
            type="button"
            className={styles.chip}
            style={colourOf(tag)}
            title={tag.type || "Tag"}
            onClick={() => link(tag.id)}
          >
            {tag.name}
          </button>
        ))}
        {!free.length && !name.trim() && (
          <span className={styles.about}>No tags yet. Type a name to make one.</span>
        )}
      </div>
      {isNew && (
        <>
          <input
            list={typesId}
            aria-label="Type of the new tag"
            placeholder="Type for the new tag (optional)"
            value={type}
            onChange={(e) => setType(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <datalist id={typesId}>
            {[...new Set([...USUAL_TYPES, ...tagLib.map((t) => t.type)])]
              .filter(Boolean)
              .map((known) => (
                <option key={known}>{known}</option>
              ))}
          </datalist>
          <Button onClick={submit}>+ New tag “{name.trim()}”</Button>
        </>
      )}
    </section>
  );
}
