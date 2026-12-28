import { useState } from "react";
import {
  allNotes,
  findNotes,
  groupedBy,
  splitAtMatches,
  tagsWithNotes,
  type ListedNote,
} from "../../model/allNotes.ts";
import type { NoteKind } from "../../model/sceneNotes.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import { Segments } from "../../ui/Segments.tsx";
import { useShownColours } from "../workspace/useShownColours.ts";
import styles from "./AllNotes.module.css";

type Tab = "all" | NoteKind;

const TABS: { id: Tab; label: string; kinds: NoteKind[] }[] = [
  { id: "all", label: "All", kinds: [] },
  { id: "text", label: "Text notes", kinds: ["text"] },
  { id: "thread", label: "Thread notes", kinds: ["thread"] },
  { id: "tag", label: "Tag notes", kinds: ["tag"] },
];

const ORDERS = [
  { label: "Story order", sort: (notes: ListedNote[]) => notes },
  { label: "By thread", sort: groupedBy((n) => n.thread) },
  { label: "By tag", sort: groupedBy((n) => n.tag) },
];

const ALL_CHAPTERS = "";

const count = (n: number, thing: string) => `${n} ${thing}${n === 1 ? "" : "s"}`;

interface AllNotesProps {
  onOpen: (note: ListedNote) => void;
  onClose: () => void;
}

/** Every note in the story in one list. */
export function AllNotes({ onOpen, onClose }: AllNotesProps) {
  const story = useStory();
  const [tab, setTab] = useState(TABS[0]);
  const [text, setText] = useState("");
  const [chapterId, setChapterId] = useState(ALL_CHAPTERS);
  const [order, setOrder] = useState(ORDERS[0]);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const notes = allNotes(story);
  const tags = tagsWithNotes(notes, story.tagLib);
  const shown = order.sort(
    findNotes(notes, {
      kinds: tab.kinds,
      chapterIds: chapterId === ALL_CHAPTERS ? [] : [chapterId],
      tagIds,
      text,
    }),
  );

  return (
    <Dialog
      title="All notes"
      onClose={onClose}
      actions={
        <Button title="Close (Esc)" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className={styles.list} data-wide-dialog>
        <p className={styles.count}>
          {count(notes.length, "note")} in{" "}
          {count(new Set(notes.map((n) => n.card.id)).size, "scene")}
        </p>
        <div className={styles.controls}>
          <Segments
            label="Kind of note"
            options={TABS}
            current={tab.id}
            onChoose={(id) => setTab(TABS.find((t) => t.id === id) ?? TABS[0])}
          />
          <input
            data-first-focus
            type="search"
            aria-label="Search notes"
            placeholder="Search notes"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <select
            aria-label="Chapter"
            value={chapterId}
            onChange={(e) => setChapterId(e.target.value)}
          >
            <option value={ALL_CHAPTERS}>All chapters</option>
            {story.chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title || "Untitled chapter"}
              </option>
            ))}
          </select>
          <select
            aria-label="Order of the list"
            value={order.label}
            onChange={(e) => setOrder(ORDERS.find((o) => o.label === e.target.value) ?? ORDERS[0])}
          >
            {ORDERS.map(({ label }) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </div>
        {tags.length > 0 && (
          <fieldset className={styles.tags} aria-label="Tags">
            <span aria-hidden="true">Tags</span>
            {tags.map(({ id, name }) => (
              <button
                key={id}
                type="button"
                className={styles.tag}
                aria-pressed={tagIds.includes(id)}
                title="Show only notes with this tag"
                onClick={() =>
                  setTagIds(tagIds.includes(id) ? tagIds.filter((t) => t !== id) : [...tagIds, id])
                }
              >
                {name}
              </button>
            ))}
          </fieldset>
        )}
        {shown.length > 0 ? (
          <ul className={styles.notes} aria-label="Notes">
            {shown.map((note) => (
              <li key={`${note.card.id} ${note.kind} ${note.id}`}>
                <NoteRow note={note} search={text} onOpen={() => onOpen(note)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.none}>
            {notes.length
              ? "No notes match."
              : "No notes yet. Tag a scene, or import a story with notes on its text, and they are listed here."}
          </p>
        )}
      </div>
    </Dialog>
  );
}

interface NoteRowProps {
  note: ListedNote;
  search: string;
  onOpen: () => void;
}

function NoteRow({ note, search, onOpen }: NoteRowProps) {
  const { chapters } = useStory();
  const coloursOf = useShownColours();
  const { card, kind, quote, text, thread, tag } = note;
  const chapter = chapters.find((c) => c.id === card.chapterId);
  return (
    <button
      type="button"
      className={styles.note}
      style={coloursOf(card)}
      title="Open this scene"
      onClick={onOpen}
    >
      <span className={styles.scene}>
        <b>
          <Marked text={card.title || "Untitled"} search={search} />
        </b>
        <small>
          {chapter ? chapter.title || "Untitled chapter" : "No chapter"}
          {!card.act && " · unplaced"}
        </small>
      </span>
      {quote && (
        <q>
          <Marked text={quote} search={search} />
        </q>
      )}
      {kind === "tag" && !quote && <small>Tagged for the whole scene</small>}
      {text && (
        <span className={styles.text}>
          <Marked text={text} search={search} />
        </span>
      )}
      {kind === "thread" && (
        <span className={styles.thread}>
          Thread: <Marked text={thread} search={search} />
        </span>
      )}
      {kind === "tag" && (
        <span className={styles.tagged}>
          Tag: <Marked text={tag || "removed tag"} search={search} />
        </span>
      )}
    </button>
  );
}

function Marked({ text, search }: { text: string; search: string }) {
  // The parts have no other name than their place, and they hold no state.
  return splitAtMatches(text, search).map((part, i) =>
    i % 2 ? <mark key={`${i} ${part}`}>{part}</mark> : part,
  );
}
