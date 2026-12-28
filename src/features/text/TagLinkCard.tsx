import { useState } from "react";
import { RichField } from "../../editor/RichField.tsx";
import type { Card, CardTag, TagData } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useTagColour } from "../tags/useTagColour.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Notes.module.css";

interface TagLinkCardProps {
  card: Card;
  link: CardTag;
  tag: TagData;
}

/** A tag on the scene, with the name in the text that it stands for. */
export function TagLinkCard({ card, link, tag }: TagLinkCardProps) {
  const project = useProject();
  const { colours } = useWorkspace();
  const colourOf = useTagColour();
  const [isEditing, setEditing] = useState(false);
  const { id, anchor = "", comment = "" } = link;
  return (
    <article
      className={styles.link}
      aria-label={`Tag ${tag.name}`}
      data-note={id}
      data-anchored={!!anchor}
      style={colourOf(tag)}
    >
      <div className={styles.head}>
        <span>
          <span className={styles.chip}>{tag.name}</span>{" "}
          <small>Tag{tag.type && ` · ${tag.type}`}</small>
        </span>
        <Button
          aria-label="Remove this tag"
          title="Remove this tag from the scene"
          onClick={() => project.update((s) => s.tagLinks.remove(card.id, id))}
        >
          ×
        </Button>
      </div>
      {isEditing ? (
        <AnchorField
          anchor={anchor}
          onSave={(name) => project.update((s) => s.tagLinks.anchor(card.id, id, name))}
          onClose={() => setEditing(false)}
        />
      ) : (
        <div className={styles.head}>
          {anchor ? (
            <q className={styles.quote} title={anchor}>
              {anchor}
            </q>
          ) : (
            <span className={styles.about}>Tagged for the whole scene.</span>
          )}
          <Button title="Change the name this tag is anchored to" onClick={() => setEditing(true)}>
            {anchor ? "Edit" : "Add name"}
          </Button>
        </div>
      )}
      <RichField
        kind="box"
        label="Comment on the tag"
        value={comment}
        placeholder="Comment on this tag..."
        onChange={(html) => project.update((s) => s.tagLinks.comment(card.id, id, html))}
        onMoreColours={() => colours.show("text")}
      />
    </article>
  );
}

interface AnchorFieldProps {
  anchor: string;
  onSave: (name: string) => void;
  onClose: () => void;
}

function AnchorField({ anchor, onSave, onClose }: AnchorFieldProps) {
  const [name, setName] = useState(anchor);
  return (
    <form
      className={styles.form}
      onSubmit={(e) => {
        e.preventDefault();
        onSave(name);
        onClose();
      }}
    >
      <input
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- it opens in place of the button that was pressed
        autoFocus
        aria-label="Name in the text"
        placeholder="Name in the text (empty = whole scene)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onClose()}
      />
      <Button onClick={(e) => e.currentTarget.form?.requestSubmit()}>Save</Button>
      <Button onClick={onClose}>Cancel</Button>
    </form>
  );
}
