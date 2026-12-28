import type { Editor } from "@tiptap/react";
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

interface SceneTextProps {
  card: Card;
  /** Gets the editor when the page opens. */
  onReady?: (editor: Editor) => void;
}

/** One scene's text, ready to write, with its notes. Its key must be the scene's id. */
export function SceneText({ card, onReady }: SceneTextProps) {
  const { notes } = useWorkspace();
  const smartQuotes = useSmartQuotes();
  const editor = useSceneEditor(card, "Scene text", smartQuotes.onType);
  useEffect(() => onReady?.(editor), [editor, onReady]);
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
