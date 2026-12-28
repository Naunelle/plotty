import { useId, useState } from "react";
import { Story } from "../../model/story.ts";
import { timesUsed } from "../../model/tagScan.ts";
import type { ProjectScan, TagData } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { NameInput } from "../../ui/NameInput.tsx";
import { RemoveFromChip, TagChip } from "../tags/TagChip.tsx";
import { DeleteTag } from "./DeleteTag.tsx";
import { MergeTag } from "./MergeTag.tsx";
import { TagColour } from "./TagColour.tsx";
import styles from "./TagLibrary.module.css";

interface TagDetailsProps {
  tag: TagData;
  scan: ProjectScan;
  message: string;
  onMessage: (message: string) => void;
  /** Called with the tag that took this one over, and what to say about it. */
  onMerged: (id: string, message: string) => void;
}

/** The name, type, colour and other names of one tag. */
export function TagDetails({ tag, scan, message, onMessage, onMerged }: TagDetailsProps) {
  const project = useProject();
  const story = useStory();
  const [isRenaming, setRenaming] = useState(false);
  const [isAdding, setAdding] = useState(false);
  const { tags } = new Story(story);
  const { id, name, aliases } = tag;

  const rename = (next: string) => {
    const owner = tags.named(next);
    const isTaken = !!owner && owner.id !== id;
    onMessage(isTaken ? `Another tag is already called “${next}”.` : "");
    project.update((s) => s.tags.rename(id, next));
  };
  const addAlias = (alias: string) => {
    const other = tags.sharing(id, alias);
    project.update((s) => s.tags.addAlias(id, alias));
    onMessage(
      other
        ? `“${alias}” is also a name of ${other.name}, so scans will list it under By reference and not tag it automatically.`
        : "",
    );
  };
  const uses = (form: string) => <small>{timesUsed(scan, id, form)}×</small>;

  return (
    <>
      <div className={styles.row}>
        {isRenaming ? (
          <NameInput
            label="Name of the tag"
            initial={name}
            onName={rename}
            onDone={() => setRenaming(false)}
          />
        ) : (
          <h3 className={styles.name}>
            <TagChip tag={tag} />
          </h3>
        )}
        <Button onClick={() => setRenaming(true)}>Rename</Button>
        <TypeField key={tag.type} tag={tag} />
        <TagColour tag={tag} />
        <MergeTag tag={tag} onMerged={onMerged} />
        <DeleteTag tag={tag} />
      </div>
      {message && <output className={styles.message}>{message}</output>}
      <h4>Names &amp; aliases — found in text</h4>
      <ul className={styles.row} aria-label="Names">
        <li className={styles.alias}>
          {name} {uses(name)}
        </li>
        {aliases.map((alias) => (
          <li key={alias} className={styles.alias}>
            {alias} {uses(alias)}
            <RemoveFromChip
              label={`Remove alias ${alias}`}
              title="Remove this alias"
              onRemove={() => project.update((s) => s.tags.removeAlias(id, alias))}
            />
          </li>
        ))}
        <li>
          {isAdding ? (
            <NameInput
              label="New alias"
              placeholder="alias"
              onName={addAlias}
              onDone={() => setAdding(false)}
            />
          ) : (
            <Button onClick={() => setAdding(true)}>+ alias</Button>
          )}
        </li>
      </ul>
    </>
  );
}

/** Any word can be a type. Those in use are suggested. Return or leaving the field keeps it. */
function TypeField({ tag }: { tag: TagData }) {
  const project = useProject();
  const story = useStory();
  const typesId = useId();
  const [type, setType] = useState(tag.type);
  return (
    <label className={styles.type}>
      Type:
      <input
        list={typesId}
        placeholder="none"
        value={type}
        onChange={(e) => setType(e.target.value)}
        onBlur={() => project.update((s) => s.tags.update(tag.id, { type: type.trim() }))}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key !== "Escape") return;
          // Or it would close the dialog around it too.
          e.preventDefault();
          setType(tag.type);
        }}
      />
      <datalist id={typesId}>
        {new Story(story).tags.types().map((t) => (
          <option key={t}>{t}</option>
        ))}
      </datalist>
    </label>
  );
}
