import { EditorContent, useEditorState, type Editor } from "@tiptap/react";
import { fmtWords } from "../model/words.ts";
import styles from "./Page.module.css";

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Lined paper with the text of a scene. */
export function Page({ editor }: { editor: Editor }) {
  const { isEmpty, selected } = useEditorState({
    editor,
    selector: ({ editor: { isEmpty: hasNothing, state } }) => ({
      isEmpty: hasNothing,
      selected: countWords(
        state.doc.textBetween(state.selection.from, state.selection.to, " ", " "),
      ),
    }),
  });
  return (
    <div className={styles.page}>
      <EditorContent className={styles.sheet} editor={editor} />
      {isEmpty && (
        <div className={styles.placeholder}>Write or paste this scene's text here...</div>
      )}
      {selected > 0 && <div className={styles.selected}>{fmtWords(selected)} selected</div>}
    </div>
  );
}
