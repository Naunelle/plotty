import { useState } from "react";
import { Story } from "../../model/story.ts";
import type { Card } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useTagColour } from "../tags/useTagColour.ts";
import styles from "./Notes.module.css";

/** The tags that a scene names but doesn't have, to add in one go. */
export function DetectTags({ card, onClose }: { card: Card; onClose: () => void }) {
  const project = useProject();
  const state = useStory();
  const colourOf = useTagColour();
  const [left, setLeft] = useState<string[]>([]);
  const { tags, tagSearch } = new Story(state);
  const found = tagSearch.newInScene(card).flatMap(({ tagId, forms }) => {
    const tag = tags.find(tagId);
    return tag ? [{ tag, forms }] : [];
  });
  const shared = tagSearch.inScene(card).ambiguous.filter(({ kind }) => kind === "shared");
  const chosen = found.filter(({ tag }) => !left.includes(tag.id));

  const apply = () => {
    project.update((s) =>
      chosen.reduce(
        (story, { tag, forms }) => story.tagLinks.add(card.id, tag.id, { anchor: forms[0].form }),
        s,
      ),
    );
    onClose();
  };
  return (
    <section className={styles.adding} aria-label="Tags found in this scene">
      <div className={styles.head}>
        <b>Tags found in this scene</b>
        <Button aria-label="Close" title="Close" onClick={onClose}>
          ×
        </Button>
      </div>
      {!found.length && (
        <p className={styles.about}>
          {state.tagLib?.length ? "Nothing new found." : "No tags yet."}
        </p>
      )}
      {found.map(({ tag, forms }) => (
        <label key={tag.id}>
          <input
            type="checkbox"
            checked={!left.includes(tag.id)}
            onChange={(e) =>
              setLeft(e.target.checked ? left.filter((id) => id !== tag.id) : [...left, tag.id])
            }
          />
          <span>
            <span className={styles.chip} style={colourOf(tag)}>
              {tag.name}
            </span>{" "}
            <small>{forms.map(({ form, count }) => `${form} ×${count}`).join(", ")}</small>
          </span>
        </label>
      ))}
      {shared.map(({ text, count }) => (
        <p key={text} className={styles.about}>
          “{text}” ×{count} belongs to more than one tag. Not applied.
        </p>
      ))}
      <div className={styles.buttons}>
        {found.length > 0 && (
          <Button disabled={!chosen.length} onClick={apply}>
            Tag scene with {chosen.length}
          </Button>
        )}
        <Button onClick={onClose}>{found.length ? "Cancel" : "Close"}</Button>
      </div>
    </section>
  );
}
