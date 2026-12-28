import { useEffect, useRef } from "react";
import { Page } from "../../editor/Page.tsx";
import { PageToolbar } from "../../editor/PageToolbar.tsx";
import { pageTools } from "../../editor/textTools.ts";
import { usePage, type TypingRule } from "../../editor/usePage.ts";
import { useSmartQuotes } from "../../editor/useSmartQuotes.ts";
import { draftWords } from "../../model/drafts.ts";
import { smartText } from "../../model/smartText.ts";
import type { Card } from "../../model/types.ts";
import { useStory } from "../../state/useProject.ts";
import { fmtWords } from "../../model/words.ts";
import { ColourButton, TitleField } from "../scene-fields/SceneHead.tsx";
import { useSceneChange } from "../scene-fields/useSceneChange.ts";
import { StampBadges } from "../stamps/StampBadges.tsx";
import { StampMenu } from "../stamps/StampMenu.tsx";
import { Button } from "../../ui/Button.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import { AddNoteMenu } from "./AddNoteMenu.tsx";
import { NotesColumn } from "./NotesColumn.tsx";
import styles from "./SceneText.module.css";
import { tagLinksOf } from "./tagLinksOf.ts";
import { useNoteTools } from "./useNoteTools.ts";
import { usePassageLooks } from "./usePassageLooks.ts";
import { useShowNote } from "./useShowNote.ts";

const asTyped: TypingRule = () => null;

/** One scene's text, ready to write, with its notes. Its key must be the scene's id. */
export function SceneText({ card }: { card: Card }) {
  const { tagLib } = useStory();
  const { colours, notes } = useWorkspace();
  const change = useSceneChange(card.id);
  const smartQuotes = useSmartQuotes();
  const editor = usePage({
    label: "Scene text",
    value: card.draft ?? "",
    onChange: (html) => change((scene) => scene.draft.write(html)),
    onType: smartQuotes[0] ? smartText : asTyped,
    passages: usePassageLooks(card),
  });
  const tools = useNoteTools(card, editor);
  const frame = useRef<HTMLElement>(null);
  useShowNote(frame);
  useEffect(() => {
    // Tiptap's own command waits for the next frame, and would lose what is typed until then.
    editor.view.focus();
  }, [editor]);
  const count = (card.critique?.length ?? 0) + tagLinksOf(card, tagLib).length;
  return (
    <section
      ref={frame}
      className={styles.frame}
      aria-label="Text"
      data-with-notes={notes.isOpen || undefined}
    >
      <div className={styles.head}>
        <ColourButton card={card} />
        <TitleField card={card} />
        <span className={styles.words}>{fmtWords(draftWords(card.draft))} words</span>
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
      <div className={styles.stamps}>
        <span>Stamps</span>
        <StampBadges card={card} />
        <StampMenu card={card} />
      </div>
      <div className={styles.body}>
        <div className={styles.text}>
          <PageToolbar
            tools={() => pageTools(editor)}
            smartQuotes={smartQuotes}
            onMoreColours={() => colours.show("text")}
          >
            <output className={styles.hint}>{tools.hint}</output>
          </PageToolbar>
          <Page editor={editor} onPassage={(id) => (id ? notes.show(id) : notes.select(null))} />
        </div>
        {notes.isOpen && <NotesColumn card={card} tools={tools} />}
      </div>
    </section>
  );
}
