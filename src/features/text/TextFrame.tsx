import type { Editor } from "@tiptap/react";
import { useRef, type ReactNode } from "react";
import { PageToolbar } from "../../editor/PageToolbar.tsx";
import { pageTools } from "../../editor/textTools.ts";
import type { SmartQuotes } from "../../editor/useSmartQuotes.ts";
import type { Card } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import { AddNoteMenu } from "./AddNoteMenu.tsx";
import { NotesColumn } from "./NotesColumn.tsx";
import styles from "./SceneText.module.css";
import { tagLinksOf } from "./tagLinksOf.ts";
import { useNoteTools } from "./useNoteTools.ts";
import { useShowNote } from "./useShowNote.ts";

interface TextFrameProps {
  title: ReactNode;
  words: number;
  /** Goes under the title. */
  strip?: ReactNode;
  /** The scene that the toolbar and the notes are for. */
  card: Card;
  editorOf: (card: Card) => Editor | null;
  smartQuotes: SmartQuotes;
  /** Says whose notes they are, when that isn't clear. */
  notesFor?: ReactNode;
  children: ReactNode;
}

/** What goes around the text of scenes: a title, one toolbar and the notes. */
export function TextFrame(props: TextFrameProps) {
  const { title, words, strip, card, editorOf, smartQuotes, notesFor, children } = props;
  const { tagLib } = useStory();
  const { colours, notes } = useWorkspace();
  const tools = useNoteTools(card, () => editorOf(card));
  const frame = useRef<HTMLElement>(null);
  useShowNote(frame);
  const count = (card.critique?.length ?? 0) + tagLinksOf(card, tagLib).length;
  return (
    <section
      ref={frame}
      className={styles.frame}
      aria-label="Text"
      data-with-notes={notes.isOpen || undefined}
    >
      <div className={styles.head}>
        {title}
        <span className={styles.words}>{fmtWords(words)} words</span>
        <AddNoteMenu tools={tools} />
        <Button
          kind="bar"
          aria-expanded={notes.isOpen}
          title="Show or hide the notes on this text"
          onClick={notes.toggle}
        >
          Notes{count > 0 && ` (${count})`}
        </Button>
      </div>
      {strip}
      <div className={styles.body}>
        <div className={styles.text}>
          <PageToolbar
            tools={() => {
              const editor = editorOf(card);
              return editor && pageTools(editor);
            }}
            smartQuotes={smartQuotes}
            onMoreColours={() => colours.show("text")}
          >
            <output className={styles.hint}>{tools.hint}</output>
          </PageToolbar>
          {children}
        </div>
        {notes.isOpen && (
          <NotesColumn card={card} tools={tools}>
            {notesFor}
          </NotesColumn>
        )}
      </div>
    </section>
  );
}
