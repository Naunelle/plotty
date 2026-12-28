import { useState } from "react";
import { Story } from "../../model/story.ts";
import {
  anyScene,
  inDraft,
  inSummary,
  taggedWith,
  type RewriteIn,
} from "../../model/story/tagReplacement.ts";
import { Tag } from "../../model/tag.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./Find.module.css";
import { Tick } from "./Tick.tsx";

const TEXTS: { label: string; text: RewriteIn }[] = [
  { label: "Scene text", text: inDraft },
  { label: "Scene summaries", text: inSummary },
];

/** Replaces the names of a tag in the text of scenes. */
export function FindTag() {
  const project = useProject();
  const state = useStory();
  const { tagLib = [] } = state;
  const [tagId, setTagId] = useState("");
  const [left, setLeft] = useState<string[]>([]);
  const [by, setBy] = useState("");
  const [texts, setTexts] = useState([TEXTS[0]]);
  const [scenes, setScenes] = useState<"any" | "tagged">("any");
  const [isRenaming, setRenaming] = useState(false);
  const [replaced, setReplaced] = useState<number | null>(null);

  const story = new Story(state);
  const tag = tagLib.find((t) => t.id === tagId);
  const safe = story.tagSearch.safeForms(tagId);
  const shared = tag ? new Tag(tag).names.all().filter((name) => !safe.includes(name)) : [];
  const names = safe.filter((name) => !left.includes(name));
  const where = {
    scenes: scenes === "any" ? anyScene : taggedWith(tagId),
    texts: texts.map(({ text }) => text),
  };
  const counts = new Map(safe.map((name) => [name, story.tagReplacement.count([name], where)]));
  const total = names.reduce((sum, name) => sum + (counts.get(name) ?? 0), 0);
  const canRename = isRenaming && !!by.trim();

  const replaceAll = () => {
    project.update((s) => {
      const changed = s.tagReplacement.apply({ tagId, names, by, ...where });
      return isRenaming ? changed.tags.rename(tagId, by) : changed;
    });
    setReplaced(total);
  };
  return (
    <>
      <select
        className={styles.field}
        aria-label="Tag"
        value={tagId}
        onChange={(e) => {
          setTagId(e.target.value);
          setLeft([]);
          setReplaced(null);
        }}
      >
        <option value="">Choose a tag…</option>
        {tagLib.map(({ id, name, type }) => (
          <option key={id} value={id}>
            {name}
            {type && ` (${type})`}
          </option>
        ))}
      </select>
      {safe.length > 0 && (
        <fieldset className={styles.names} aria-label="Names to replace">
          {safe.map((name) => (
            <Tick
              key={name}
              isOn={!left.includes(name)}
              onChange={(isOn) => {
                setLeft(isOn ? left.filter((x) => x !== name) : [...left, name]);
                setReplaced(null);
              }}
            >
              {name} <small>({counts.get(name)})</small>
            </Tick>
          ))}
        </fieldset>
      )}
      {shared.length > 0 && (
        <p className={styles.warning}>
          Left alone (shared with another tag or a reference): {shared.join(", ")}
        </p>
      )}
      <input
        className={styles.field}
        aria-label="Replace with"
        placeholder="Replace with"
        value={by}
        onChange={(e) => {
          setBy(e.target.value);
          setReplaced(null);
        }}
      />
      <div className={styles.places}>
        {TEXTS.map((option) => (
          <Tick
            key={option.label}
            isOn={texts.includes(option)}
            onChange={(isOn) =>
              setTexts(isOn ? [...texts, option] : texts.filter((t) => t !== option))
            }
          >
            {option.label}
          </Tick>
        ))}
        <Tick isOn={scenes === "tagged"} onChange={(isOn) => setScenes(isOn ? "tagged" : "any")}>
          Only scenes tagged with it
        </Tick>
        <Tick isOn={isRenaming} onChange={setRenaming}>
          Rename the tag too
        </Tick>
      </div>
      <p className={styles.hint}>Replace all can be undone with Undo.</p>
      <div className={styles.row}>
        <Button disabled={!tag || (!total && !canRename)} onClick={replaceAll}>
          Replace all{total > 0 && ` (${total})`}
        </Button>
        <output className={styles.hint}>
          {replaced !== null && `Replaced ${replaced}`}
          {replaced === null && tag && !total && "No matches"}
        </output>
      </div>
    </>
  );
}
