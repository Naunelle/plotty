import { useState } from "react";
import { autoMatchSections, matchedScenes, reassign } from "../../model/draftImport.ts";
import { Story } from "../../model/story.ts";
import { keepTitle, sectionTitle } from "../../model/story/manuscriptImport.ts";
import type { Card, DraftSection, SectionMatch } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./ImportManuscript.module.css";

const STATUSES: Record<string, string> = {
  matched: "Matched",
  check: "Check",
  manual: "Your choice",
  new: "New scene",
  skip: "Skipped",
};

const PLACES = [
  { label: "Place them, in order", act: 1 },
  { label: "Leave them unplaced", act: null },
];

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

interface MatchSectionsProps {
  sections: DraftSection[];
  onClose: () => void;
  onBack: () => void;
}

/** Shows which scene each section goes to, and imports them. */
export function MatchSections({ sections, onClose, onBack }: MatchSectionsProps) {
  const project = useProject();
  const state = useStory();
  const story = new Story(state);
  const scenes = story.order.sort(state.cards, (card) => card.id);
  const [matches, setMatches] = useState(() => autoMatchSections(sections, scenes));
  const [place, setPlace] = useState(PLACES[0]);
  const [takesTitles, setTakesTitles] = useState(false);
  const [dropsStarters, setDropsStarters] = useState(true);

  const matched = matchedScenes(matches);
  const count = (status: string) => matches.filter((m) => m.status === status).length;
  const added = count("new");
  const importing = sections.length - count("skip");
  const replaced = state.cards.filter((c) => c.draft && matched.includes(c.id)).length;
  const starters = story.starters.ids().filter((id) => !matched.includes(id)).length;
  const lastChapter = state.chapters.at(-1);

  const importAll = () => {
    project.update((s) =>
      (dropsStarters ? s.starters.remove(matched) : s).manuscript.fill(sections, matches, {
        title: takesTitles ? sectionTitle : keepTitle,
        act: place.act,
      }),
    );
    onClose();
  };

  return (
    <Dialog
      title="Import from Scrivener"
      onClose={onClose}
      actions={
        <>
          <span className={styles.hint}>Undo reverts the import.</span>
          <Button onClick={onClose}>Cancel</Button>
          <Button disabled={!importing} onClick={importAll}>
            Import {plural(importing, "section", "sections")}
          </Button>
        </>
      }
    >
      <p className={styles.found} data-wide-dialog>
        <span>
          <b>{sections.length}</b> {sections.length === 1 ? "section" : "sections"} found:{" "}
          {count("matched")} matched, {count("check")} to check, {added} new.
        </span>
        <Button onClick={onBack}>Choose a different file</Button>
      </p>
      <ul className={styles.sections} aria-label="Sections">
        {sections.map((section, i) => (
          // Sections can share a title, and their order never changes.
          <li key={`${i} ${section.title}`}>
            <SectionRow
              section={section}
              match={matches[i]}
              scenes={scenes}
              taken={matched}
              onMatch={(target) => setMatches(reassign(matches, i, target))}
            />
          </li>
        ))}
      </ul>
      {added > 0 && (
        <p>
          <label>
            {plural(added, "new scene", "new scenes")}:{" "}
            <select
              value={place.label}
              onChange={(e) =>
                setPlace(PLACES.find((p) => p.label === e.target.value) ?? PLACES[0])
              }
            >
              {PLACES.map(({ label }) => (
                <option key={label}>{label}</option>
              ))}
            </select>
          </label>{" "}
          {lastChapter && <>in the last chapter, “{lastChapter.title || "Untitled chapter"}”.</>}
        </p>
      )}
      <label>
        <input
          type="checkbox"
          checked={takesTitles}
          onChange={(e) => setTakesTitles(e.target.checked)}
        />{" "}
        Rename matched scenes to the Scrivener titles
      </label>
      {starters > 0 && (
        <label>
          <input
            type="checkbox"
            checked={dropsStarters}
            onChange={(e) => setDropsStarters(e.target.checked)}
          />{" "}
          Remove {plural(starters, "untouched starter scene", "untouched starter scenes")} that
          nothing is matched to. Scenes you've edited or moved are never removed.
        </label>
      )}
      {replaced > 0 && (
        <p className={styles.warning}>
          {plural(replaced, "scene already has", "scenes already have")} text. Importing replaces
          it, and Undo restores it.
        </p>
      )}
    </Dialog>
  );
}

interface SectionRowProps {
  section: DraftSection;
  match: SectionMatch;
  scenes: Card[];
  /** The scenes that a section goes to. */
  taken: string[];
  onMatch: (target: string) => void;
}

function SectionRow({ section, match, scenes, taken, onMatch }: SectionRowProps) {
  return (
    <>
      <span className={styles.section} title={section.title}>
        {section.title} <small>{fmtWords(section.words)}</small>
      </span>
      <select
        aria-label={`Scene for ${section.title}`}
        value={match.target}
        onChange={(e) => onMatch(e.target.value)}
      >
        <option value="new">Create new scene</option>
        <option value="skip">Skip</option>
        {scenes.map(({ id, title }) => (
          <option key={id} value={id}>
            {title || "Untitled"}
            {taken.includes(id) && id !== match.target && " (taken)"}
          </option>
        ))}
      </select>
      <span className={styles.status} data-status={match.status}>
        {STATUSES[match.status]}
      </span>
    </>
  );
}
