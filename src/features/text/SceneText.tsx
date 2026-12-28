import { useEffect } from "react";
import { Page } from "../../editor/Page.tsx";
import { useSmartQuotes } from "../../editor/useSmartQuotes.ts";
import { draftWords } from "../../model/drafts.ts";
import type { Card } from "../../model/types.ts";
import { ColourButton, TitleField } from "../scene-fields/SceneHead.tsx";
import { StampBadges } from "../stamps/StampBadges.tsx";
import { StampMenu } from "../stamps/StampMenu.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneText.module.css";
import { TextFrame } from "./TextFrame.tsx";
import { useSceneEditor } from "./useSceneEditor.ts";

/** One scene's text, ready to write, with its notes. Its key must be the scene's id. */
export function SceneText({ card }: { card: Card }) {
  const { notes } = useWorkspace();
  const smartQuotes = useSmartQuotes();
  const editor = useSceneEditor(card, "Scene text", smartQuotes.onType);
  useEffect(() => {
    // Tiptap's own command waits for the next frame, and would lose what is typed until then.
    editor.view.focus();
  }, [editor]);
  return (
    <TextFrame
      card={card}
      editorOf={() => editor}
      smartQuotes={smartQuotes}
      words={draftWords(card.draft)}
      title={
        <>
          <ColourButton card={card} />
          <TitleField card={card} />
        </>
      }
      strip={
        <div className={styles.stamps}>
          <span>Stamps</span>
          <StampBadges card={card} />
          <StampMenu card={card} />
        </div>
      }
    >
      <Page kind="sheet" editor={editor} onPassage={notes.point} />
    </TextFrame>
  );
}
