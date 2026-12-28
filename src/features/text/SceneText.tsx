import { useEffect, type ReactNode } from "react";
import { Page } from "../../editor/Page.tsx";
import { PageToolbar } from "../../editor/PageToolbar.tsx";
import { pageTools } from "../../editor/textTools.ts";
import { usePage, type TypingRule } from "../../editor/usePage.ts";
import { useSmartQuotes } from "../../editor/useSmartQuotes.ts";
import { draftWords } from "../../model/drafts.ts";
import { smartText } from "../../model/smartText.ts";
import type { Card } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { ColourButton, TitleField } from "../scene-fields/SceneHead.tsx";
import { useSceneChange } from "../scene-fields/useSceneChange.ts";
import { StampBadges } from "../stamps/StampBadges.tsx";
import { StampMenu } from "../stamps/StampMenu.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneText.module.css";

const asTyped: TypingRule = () => null;

/** One scene's text, ready to write. Its key must be the scene's id. */
export function SceneText({ card }: { card: Card }) {
  const { colours } = useWorkspace();
  const change = useSceneChange(card.id);
  const smartQuotes = useSmartQuotes();
  const editor = usePage({
    label: "Scene text",
    value: card.draft ?? "",
    onChange: (html) => change((scene) => scene.draft.write(html)),
    onType: smartQuotes[0] ? smartText : asTyped,
  });
  useEffect(() => {
    // Tiptap's own command waits for the next frame, and would lose what is typed until then.
    editor.view.focus();
  }, [editor]);
  return (
    <TextFrame card={card}>
      <PageToolbar
        tools={() => pageTools(editor)}
        smartQuotes={smartQuotes}
        onMoreColours={() => colours.show("text")}
      />
      <Page editor={editor} />
    </TextFrame>
  );
}

function TextFrame({ card, children }: { card: Card; children: ReactNode }) {
  return (
    <section className={styles.frame} aria-label="Text">
      <div className={styles.head}>
        <ColourButton card={card} />
        <TitleField card={card} />
        <span className={styles.words}>{fmtWords(draftWords(card.draft))} words</span>
      </div>
      <div className={styles.stamps}>
        <span>Stamps</span>
        <StampBadges card={card} />
        <StampMenu card={card} />
      </div>
      <div className={styles.body}>{children}</div>
    </section>
  );
}
