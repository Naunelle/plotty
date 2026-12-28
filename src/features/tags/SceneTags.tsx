import { useId, useState } from "react";
import { Scene } from "../../model/scene.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import type { Card } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import styles from "./Tags.module.css";
import { useTagColour } from "./useTagColour.ts";

/** The tags of one scene. Typing the name of a tag that doesn't exist makes it. */
export function SceneTags({ card }: { card: Card }) {
  const project = useProject();
  const { tagLib = [] } = useStory();
  const [name, setName] = useState("");
  const listId = useId();
  const colourOf = useTagColour();
  const links = card.tags.flatMap(({ id, type, tagId }) => {
    const tag = type === "TagLink" && tagLib.find((t) => t.id === tagId);
    return tag ? [{ id, tag }] : [];
  });
  const free = tagLib.filter((tag) => !new Scene(card).tags.has(linkTo(tag.id)));
  const add = () => {
    project.update((s) => {
      const { story, tag } = s.tags.add({ name });
      return tag ? story.tagLinks.add(card.id, tag.id) : story;
    });
    setName("");
  };
  return (
    <div className={styles.sceneTags}>
      <b className={styles.label}>Tags</b>
      {links.map(({ id, tag }) => (
        <span key={id} className={styles.chip} style={colourOf(tag)}>
          {tag.name}
          <button
            type="button"
            className={styles.remove}
            aria-label={`Remove tag ${tag.name}`}
            title="Remove this tag from the scene"
            onClick={() => project.update((s) => s.tagLinks.remove(card.id, id))}
          >
            ×
          </button>
        </span>
      ))}
      <input
        className={styles.newLink}
        list={listId}
        aria-label="Tag this scene"
        placeholder="+ tag"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") add();
        }}
      />
      <datalist id={listId}>
        {free.map((tag) => (
          <option key={tag.id}>{tag.name}</option>
        ))}
      </datalist>
    </div>
  );
}
