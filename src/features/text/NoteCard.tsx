import { useEffect, useRef, useState } from "react";
import { RichField } from "../../editor/RichField.tsx";
import { hasMark } from "../../model/drafts.ts";
import type { Card, Critique } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { NoteLinks } from "../scene-fields/NoteLinks.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Notes.module.css";
import type { NoteTools } from "./useNoteTools.ts";
import { useThreadColours } from "../workspace/useThreadColours.ts";

interface NoteCardProps {
  card: Card;
  note: Critique;
  number: number;
  tools: NoteTools;
}

/** A note on a passage of the text. */
export function NoteCard({ card, note, number, tools }: NoteCardProps) {
  const project = useProject();
  const { threads } = useStory();
  const { notes, colours } = useWorkspace();
  const threadColours = useThreadColours();
  const root = useRef<HTMLElement>(null);
  const { id, quote, text, thread } = note;
  const [firstField] = useState(() => (tools.fresh?.id === id ? tools.fresh.field : null));
  const [isPicking, setPicking] = useState(firstField === "thread");
  const isDetached = !hasMark(card.draft, id);
  const colour = threadColours.get(thread);

  useEffect(() => {
    if (!firstField) return;
    root.current
      ?.querySelector<HTMLElement>(`[data-field="${firstField}"] :is(select, [role="textbox"])`)
      ?.focus({ preventScroll: true });
  }, [firstField]);

  const select = { onClick: () => notes.select(id) };
  return (
    <article
      ref={root}
      className={styles.note}
      aria-label={`Note ${number}`}
      data-note={id}
      data-selected={notes.selected === id}
      data-detached={isDetached}
      style={colour ? { "--thread": colour } : {}}
      {...select}
    >
      <div className={styles.head}>
        <b>
          {number}
          {isDetached && " · detached"}
        </b>
        <span className={styles.buttons}>
          {isDetached && (
            <Button
              title="Highlight a passage in the text, then press this to attach the note to it"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => tools.reattach(id)}
            >
              Re-attach
            </Button>
          )}
          {thread || isPicking ? (
            <span data-field="thread">
              <select
                aria-label="Thread"
                title="Link this note to a thread"
                value={thread}
                onChange={(e) => {
                  project.update((s) => s.threads.moveNote(card.id, id, e.target.value));
                  setPicking(false);
                }}
                onBlur={() => setPicking(false)}
              >
                <option value="">No thread</option>
                {threads.length === 0 && (
                  <option disabled>No threads yet (make one on the Wheel)</option>
                )}
                {threads.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </span>
          ) : (
            threads.length > 0 && (
              <Button title="Link this note to a plot thread" onClick={() => setPicking(true)}>
                + Thread
              </Button>
            )
          )}
          <Button
            title="Tag this scene, using this passage as the name"
            onClick={() => tools.addTag(quote)}
          >
            + Tag
          </Button>
          <Button
            aria-label="Delete this note"
            title="Delete this note and its highlight"
            onClick={(e) => {
              e.stopPropagation();
              notes.select(null);
              project.update((s) => s.threads.deleteNote(card.id, id));
            }}
          >
            ×
          </Button>
        </span>
      </div>
      {quote && (
        <q className={styles.quote} title={quote}>
          {quote}
        </q>
      )}
      {isDetached && (
        <p className={styles.about}>
          Its highlight was removed. Highlight a passage in the text, then press Re-attach.
        </p>
      )}
      <div data-field="text">
        <RichField
          kind="box"
          label="Note"
          value={text}
          placeholder="Your note..."
          onChange={(html) =>
            project.update((s) =>
              s.scenes.change([card.id], ({ passageNotes }) =>
                passageNotes.change(id, { text: html }),
              ),
            )
          }
          onMoreColours={() => colours.show("text")}
        />
      </div>
      <NoteLinks html={text} />
    </article>
  );
}
