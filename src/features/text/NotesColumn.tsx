import type { ReactNode } from "react";
import { useStory } from "../../state/useProject.ts";
import { orderNotesByText } from "../../model/drafts.ts";
import { NOTE_FILTERS, kindOf, unmarkedThreads } from "../../model/sceneNotes.ts";
import type { Card } from "../../model/types.ts";
import { Button } from "../../ui/Button.tsx";
import { Segments } from "../../ui/Segments.tsx";
import { useTagColour } from "../tags/useTagColour.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { DetectTags } from "./DetectTags.tsx";
import { NoteCard } from "./NoteCard.tsx";
import styles from "./Notes.module.css";
import { TagComposer } from "./TagComposer.tsx";
import { TagLinkCard } from "./TagLinkCard.tsx";
import { ThreadLinkCard } from "./ThreadLinkCard.tsx";
import { tagLinksOf } from "./tagLinksOf.ts";
import type { NoteTools } from "./useNoteTools.ts";

interface NotesColumnProps {
  card: Card;
  tools: NoteTools;
  /** Goes under the heading. */
  children?: ReactNode;
}

/** The notes on one scene: on its text, its threads and its tags. */
export function NotesColumn({ card, tools, children }: NotesColumnProps) {
  const { tagLib = [] } = useStory();
  const { notes, filters } = useWorkspace();
  const { filter } = notes;
  const { adding } = tools;
  const all = tagLinksOf(card, tagLib);
  const onText = orderNotesByText(card.critique, card.draft)
    .map((note, i) => ({ note, number: i + 1 }))
    .filter(({ note }) => filter.kinds.includes(kindOf(note)));
  const threads = filter.kinds.includes("thread") ? unmarkedThreads(card) : [];
  const tags = filter.kinds.includes("tag")
    ? all.filter(({ tag }) => !filters.noteTags.length || filters.noteTags.includes(tag.id))
    : [];
  const isEmpty = !adding && !onText.length && !threads.length && !tags.length;
  return (
    <section className={styles.column} aria-label="Notes on this text">
      <h3>Notes on this text</h3>
      {children}
      <Segments
        label="Kind of note"
        options={NOTE_FILTERS}
        current={filter.id}
        onChoose={notes.setFilter}
      />
      {filter.kinds.includes("tag") && <TagChips />}
      <div className={styles.cards}>
        {adding?.kind === "tag" && (
          <TagComposer
            key={card.id}
            card={card}
            anchor={adding.anchor}
            onClose={tools.doneAdding}
          />
        )}
        {adding?.kind === "detect" && <DetectTags card={card} onClose={tools.doneAdding} />}
        {onText.map(({ note, number }) => (
          <NoteCard key={note.id} card={card} note={note} number={number} tools={tools} />
        ))}
        {threads.map((link) => (
          <ThreadLinkCard key={link.id} card={card} link={link} tools={tools} />
        ))}
        {tags.map(({ link, tag }) => (
          <TagLinkCard key={link.id} card={card} link={link} tag={tag} />
        ))}
        {isEmpty && (
          <p className={styles.none}>
            {all.length && filter.kinds.includes("tag")
              ? "No notes for the chosen tags on this scene."
              : filter.none}
          </p>
        )}
      </div>
    </section>
  );
}

function TagChips() {
  const { tagLib = [] } = useStory();
  const { noteTags, toggleNoteTag, clearNoteTags } = useWorkspace().filters;
  const colourOf = useTagColour();
  if (!tagLib.length) return null;
  return (
    <fieldset className={styles.chips} aria-label="Tags of the notes">
      {tagLib.map((tag) => (
        <button
          key={tag.id}
          type="button"
          className={styles.chip}
          style={colourOf(tag)}
          aria-pressed={noteTags.includes(tag.id)}
          title={
            noteTags.includes(tag.id)
              ? "Stop filtering by this tag"
              : "Show only tag notes for the chosen tags"
          }
          onClick={() => toggleNoteTag(tag.id)}
        >
          {tag.name}
        </button>
      ))}
      {noteTags.length > 0 && (
        <Button title="Show tag notes for every tag" onClick={clearNoteTags}>
          Clear
        </Button>
      )}
    </fieldset>
  );
}
