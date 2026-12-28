import { useState } from "react";
import { inScope } from "../../model/cards.ts";
import { Scene } from "../../model/scene.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import type { ChapterScope, TagData } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { useSecondClick } from "../../ui/useSecondClick.ts";
import { TagLibraryDialog } from "../tag-library/TagLibraryDialog.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Tags.module.css";
import { useTagColour } from "./useTagColour.ts";

const ALL_TYPES = "all";

/** The story's tags. Clicking one dims every scene that doesn't have it. */
export function TagFilterBar({ scope }: { scope: ChapterScope }) {
  const project = useProject();
  const { tagLib = [], cards } = useStory();
  const { filters } = useWorkspace();
  const [type, setType] = useState(ALL_TYPES);
  const [name, setName] = useState("");
  const types = [...new Set(tagLib.map((t) => t.type))];
  const isShown = (tag: TagData) => type === ALL_TYPES || tag.type === type;
  const count = (id: string, among = cards) =>
    among.filter((card) => new Scene(card).tags.has(linkTo(id))).length;
  const inView = cards.filter((c) => inScope(scope, c.chapterId));
  const { tag: current } = filters;

  return (
    <div className={styles.bar}>
      <b className={styles.label}>Tags</b>
      {tagLib.filter(isShown).map((tag) => (
        <FilterChip key={tag.id} tag={tag} count={count(tag.id)} />
      ))}
      <input
        className={styles.newTag}
        aria-label="Add tag"
        placeholder="Add tag…"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter") return;
          project.update((s) => s.tags.add({ name, type: type === ALL_TYPES ? "" : type }).story);
          setName("");
        }}
      />
      {types.length > 1 && (
        <select
          className={styles.types}
          aria-label="Type of tag"
          title="Show tags of one type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value={ALL_TYPES}>Type: all</option>
          {types.map((name) => (
            <option key={name} value={name}>
              {name || "(no type)"}
            </option>
          ))}
        </select>
      )}
      <LibraryButtons />
      {current && (
        <p className={styles.filtering}>
          <span>
            Filtering: scenes tagged <b>{current.name}</b> — {count(current.id, inView)} of{" "}
            {inView.length} shown, others dimmed
          </span>
          <Button onClick={() => filters.toggleTag(current.id)}>Clear filter</Button>
        </p>
      )}
      <div className={styles.help}>
        <HelpNote>
          Click a tag to show only its scenes; the others dim. × on a tag deletes it from every
          scene (click twice). <b>Library…</b> opens the tags library over this view;{" "}
          <b>Scan text for tags…</b> opens it with a preview of scenes that mention a tag but are
          not tagged yet.
        </HelpNote>
      </div>
    </div>
  );
}

function LibraryButtons() {
  const [isOpen, setOpen] = useState(false);
  const [startsScanning, setStartsScanning] = useState(false);
  const open = (scans: boolean) => {
    setStartsScanning(scans);
    setOpen(true);
  };
  return (
    <>
      <Button
        title="Open the tags library: rename, merge, aliases, types and colours"
        onClick={() => open(false)}
      >
        Library…
      </Button>
      <Button
        title="Find tag names in the scene text that are not tagged yet"
        onClick={() => open(true)}
      >
        Scan text for tags…
      </Button>
      {isOpen && (
        <TagLibraryDialog startsScanning={startsScanning} onClose={() => setOpen(false)} />
      )}
    </>
  );
}

function FilterChip({ tag, count }: { tag: TagData; count: number }) {
  const project = useProject();
  const { filters } = useWorkspace();
  const colourOf = useTagColour();
  const isOn = filters.tag?.id === tag.id;
  const remove = () => project.update((s) => s.tags.delete(tag.id));
  const { isArmed, click } = useSecondClick(remove);
  const scenes = `${count} scene${count === 1 ? "" : "s"}`;
  return (
    <span className={styles.chip} data-on={isOn} style={colourOf(tag)}>
      <button
        type="button"
        className={styles.name}
        aria-pressed={isOn}
        title={isOn ? "Click to stop filtering" : "Click to show only scenes with this tag"}
        onClick={() => filters.toggleTag(tag.id)}
      >
        {tag.name} <small>{count}</small>
      </button>
      <button
        type="button"
        className={styles.remove}
        data-armed={isArmed}
        aria-label={`Delete tag ${tag.name}`}
        title={isArmed ? `Click again to delete this tag from ${scenes}` : "Delete this tag"}
        onClick={count ? click : remove}
      >
        {isArmed ? "delete?" : "×"}
      </button>
    </span>
  );
}
