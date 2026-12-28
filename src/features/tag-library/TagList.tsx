import { useState } from "react";
import { Scene } from "../../model/scene.ts";
import { Story } from "../../model/story.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { NameInput } from "../../ui/NameInput.tsx";
import { useTagColour } from "../tags/useTagColour.ts";
import styles from "./TagLibrary.module.css";
import { useAddTag } from "./useAddTag.ts";

interface TagListProps {
  current: string | null;
  onChoose: (id: string) => void;
}

/** Every tag, by type, with the number of scenes that have it. */
export function TagList({ current, onChoose }: TagListProps) {
  const story = useStory();
  const addTag = useAddTag();
  const colourOf = useTagColour();
  const [search, setSearch] = useState("");
  const [isAdding, setAdding] = useState(false);
  const { tags } = new Story(story);
  const groups = tags.byType(tags.matching(search));
  const untyped = tags.types().length ? "No type" : "Tags";
  const count = (id: string) =>
    story.cards.filter((card) => new Scene(card).tags.has(linkTo(id))).length;

  return (
    <nav className={styles.list} aria-label="Tags">
      <input
        type="search"
        aria-label="Search tags"
        placeholder="Search tags…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {groups.map(({ type, tags: members }) => (
        <section key={type} aria-label={type || untyped}>
          <h3>{type || untyped}</h3>
          <ul>
            {members.map((tag) => (
              <li key={tag.id}>
                <button
                  type="button"
                  aria-pressed={tag.id === current}
                  style={colourOf(tag)}
                  onClick={() => onChoose(tag.id)}
                >
                  <span className={styles.swatch}>{tag.name}</span> <small>{count(tag.id)}</small>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!groups.length && !!story.tagLib?.length && <p className={styles.none}>No tag matches.</p>}
      {isAdding ? (
        <NameInput
          label="Name of the new tag"
          placeholder="Tag name, then Enter"
          onName={(name) => {
            const id = addTag(name);
            // Or the new tag could be left out of the list.
            setSearch("");
            if (id) onChoose(id);
          }}
          onDone={() => setAdding(false)}
        />
      ) : (
        <Button onClick={() => setAdding(true)}>+ New tag</Button>
      )}
    </nav>
  );
}
