import { EditorContent, useEditorState, type Editor } from "@tiptap/react";
import type { MouseEvent } from "react";
import { fmtWords } from "../model/words.ts";
import styles from "./Page.module.css";

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

interface PageProps {
  /** A sheet fills its place and scrolls. A part is as long as its text. */
  kind: "sheet" | "part";
  editor: Editor;
  /** Called with the note whose passage is clicked, or null for other text. */
  onPassage: (noteId: string | null) => void;
}

const passageAt = (target: EventTarget) =>
  target instanceof Element ? target.closest<HTMLElement>("[data-passage]") : null;

/** Lined paper with the text of a scene. */
export function Page({ kind, editor, onPassage }: PageProps) {
  const { isEmpty, selected } = useEditorState({
    editor,
    selector: ({ editor: { isEmpty: hasNothing, state } }) => ({
      isEmpty: hasNothing,
      selected: countWords(
        state.doc.textBetween(state.selection.from, state.selection.to, " ", " "),
      ),
    }),
  });
  const clicks = {
    onClick: (e: MouseEvent) => onPassage(passageAt(e.target)?.dataset.passage ?? null),
  };
  return (
    <div className={`${styles.page} ${styles[kind]}`} {...clicks}>
      <EditorContent className={styles.text} editor={editor} />
      {isEmpty && (
        <div className={styles.placeholder}>Write or paste this scene's text here...</div>
      )}
      {selected > 0 && <div className={styles.selected}>{fmtWords(selected)} selected</div>}
    </div>
  );
}
