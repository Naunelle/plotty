import { useMemo, useState, type KeyboardEvent } from "react";
import { Story } from "../../model/story.ts";
import {
  SEARCH_PLACES,
  findMatches,
  inStoryOrder,
  replaceMatch,
  replaceMatches,
  searchPattern,
  type Match,
} from "../../model/storySearch.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Find.module.css";
import { Tick } from "./Tick.tsx";

const START = { find: "", matchCase: false, wholeWord: true };

/** Finds words anywhere in the story, and replaces them one by one or all at once. */
export function FindText() {
  const project = useProject();
  const state = useStory();
  const [wanted, setWanted] = useState(START);
  const [by, setBy] = useState("");
  const [left, setLeft] = useState<string[]>([]);
  /** Counts on past the last match, which is then the first one again. */
  const [at, setAt] = useState<number | null>(null);
  const [replaced, setReplaced] = useState<number | null>(null);

  const pattern = useMemo(() => searchPattern(wanted), [wanted]);
  const found = useMemo(() => {
    const story = new Story(state);
    return SEARCH_PLACES.map((place) => ({
      place,
      matches: pattern ? findMatches(story, pattern, place) : [],
    }));
  }, [state, pattern]);
  const chosen = found.filter(({ place }) => !left.includes(place.id));
  const matches = inStoryOrder(
    new Story(state),
    chosen.flatMap((p) => p.matches),
  );
  const total = matches.length;
  const index = at === null || !total ? null : at % total;
  const here = index === null ? null : matches[index];
  const touchesThreads = chosen.some(({ place, matches: m }) => place.id === "threads" && m.length);

  const look = (change: Partial<typeof START>) => {
    setWanted({ ...wanted, ...change });
    setAt(null);
    setReplaced(null);
  };
  const step = (by1: 1 | -1) => {
    setReplaced(null);
    if (index === null) setAt(by1 === 1 ? 0 : Math.max(0, total - 1));
    else setAt((index + by1 + total) % total);
  };
  const replaceOne = () => {
    if (!pattern || !here || index === null) {
      step(1);
      return;
    }
    project.update((s) => replaceMatch(s, here, pattern, by));
    // What was put in can match too, and isn't changed again.
    setAt(index + (by.match(pattern)?.length ?? 0));
    setReplaced(null);
  };
  const replaceAll = () => {
    if (!pattern) return;
    const places = chosen.map(({ place }) => place);
    project.update((s) => replaceMatches(s, pattern, by, places));
    setAt(null);
    setReplaced(total);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && total) step(e.shiftKey ? -1 : 1);
  };

  return (
    <>
      <input
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- the panel was opened to type in
        autoFocus
        className={styles.field}
        aria-label="Find"
        placeholder="Find (e.g. a character's name)"
        value={wanted.find}
        onChange={(e) => look({ find: e.target.value })}
        onKeyDown={onKeyDown}
      />
      <input
        className={styles.field}
        aria-label="Replace with"
        placeholder="Replace with"
        value={by}
        onChange={(e) => {
          setBy(e.target.value);
          setReplaced(null);
        }}
        onKeyDown={onKeyDown}
      />
      <div className={styles.row}>
        <Tick isOn={wanted.matchCase} onChange={(matchCase) => look({ matchCase })}>
          Match case
        </Tick>
        <Tick isOn={wanted.wholeWord} onChange={(wholeWord) => look({ wholeWord })}>
          Whole word
        </Tick>
      </div>
      <fieldset className={styles.places} aria-label="Where to look">
        {found.map(({ place: { id, label }, matches: { length } }) => (
          <Tick
            key={id}
            isOn={!left.includes(id)}
            onChange={(isOn) => {
              setLeft(isOn ? left.filter((x) => x !== id) : [...left, id]);
              setAt(null);
            }}
          >
            {label} <small>({length})</small>
          </Tick>
        ))}
      </fieldset>
      {touchesThreads && (
        <p className={styles.warning}>
          Heads up: renaming a thread changes it everywhere. It keeps its colour, lane and notes. If
          the new name matches a thread that already exists, the two threads merge and the existing
          one's colour, lane and notes are kept. Untick Thread names to leave threads alone.
        </p>
      )}
      <p className={styles.hint}>
        Find next only looks; Replace changes the highlighted match and moves on; Replace all
        changes every match. Undo reverses any of them.
      </p>
      <div className={styles.row}>
        <Button
          aria-label="Previous match"
          title="Previous match (Shift+Enter)"
          disabled={!total}
          onClick={() => step(-1)}
        >
          ‹
        </Button>
        <Button title="Show the next match (Enter)" disabled={!total} onClick={() => step(1)}>
          Find next
        </Button>
        <Button
          title="Replace the highlighted match, then move to the next"
          disabled={!total}
          onClick={replaceOne}
        >
          Replace
        </Button>
        <Button disabled={!total} onClick={replaceAll}>
          Replace all{total > 0 && ` (${total})`}
        </Button>
        <output className={styles.hint}>
          {replaced !== null && `Replaced ${replaced}`}
          {replaced === null && pattern && !total && "No matches"}
        </output>
      </div>
      {here && index !== null && <Found match={here} index={index} total={total} />}
    </>
  );
}

function Found({ match, index, total }: { match: Match; index: number; total: number }) {
  const { sceneWindow } = useWorkspace();
  const { text, before, hit, after } = match;
  const { cardId } = text;
  return (
    <section className={styles.found} aria-label="Match">
      <small>
        Match {index + 1} of {total} · {text.label}
        {text.of && `: ${text.of}`}
      </small>
      <p>
        {before}
        <mark>{hit}</mark>
        {after}
      </p>
      {cardId && (
        <Button title="Open this scene in Edit scene" onClick={() => sceneWindow.open(cardId)}>
          Open scene
        </Button>
      )}
    </section>
  );
}
