import type { Editor } from "@tiptap/react";
import { useEffect, useRef, useState, type RefObject } from "react";
import { Page } from "../../editor/Page.tsx";
import type { TypingRule } from "../../editor/usePage.ts";
import { useSmartQuotes } from "../../editor/useSmartQuotes.ts";
import { draftWords } from "../../model/drafts.ts";
import type { Card } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { useStory } from "../../state/useProject.ts";
import { TitleField } from "../scene-fields/SceneHead.tsx";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneText.module.css";
import { TextFrame } from "./TextFrame.tsx";
import { useSceneEditor } from "./useSceneEditor.ts";

type Editors = RefObject<Map<string, Editor>>;

/** The texts of several scenes, one after another. The tools and notes are for the one in use. */
export function ScenesText({ cards }: { cards: Card[] }) {
  const smartQuotes = useSmartQuotes();
  const editors: Editors = useRef(new Map());
  const [usedId, setUsedId] = useState("");
  const used = cards.find((c) => c.id === usedId) ?? cards[0];
  return (
    <TextFrame
      card={used}
      editorOf={({ id }) => editors.current.get(id) ?? null}
      smartQuotes={smartQuotes}
      words={cards.reduce((sum, c) => sum + draftWords(c.draft), 0)}
      title={<b className={styles.several}>{cards.length} scenes selected</b>}
      notesFor={
        <p className={styles.notesFor}>
          Notes for: <b>{used.title || "Untitled"}</b>
        </p>
      }
    >
      <div className={styles.parts}>
        {cards.map((card, i) => (
          <ScenePart
            key={card.id}
            card={card}
            isFirst={i === 0}
            editors={editors}
            onType={smartQuotes.onType}
            onUse={() => setUsedId(card.id)}
          />
        ))}
      </div>
    </TextFrame>
  );
}

interface ScenePartProps {
  card: Card;
  isFirst: boolean;
  /** Where the part leaves its editor, for the toolbar. */
  editors: Editors;
  onType: TypingRule;
  onUse: () => void;
}

function ScenePart({ card, isFirst, editors, onType, onUse }: ScenePartProps) {
  const { chapters } = useStory();
  const { notes } = useWorkspace();
  const coloursOf = useShownColours();
  const name = card.title || "Untitled";
  const editor = useSceneEditor(card, `Text of ${name}`, onType);
  useEffect(() => {
    const all = editors.current;
    all.set(card.id, editor);
    return () => void all.delete(card.id);
  }, [editors, card.id, editor]);
  return (
    <article aria-label={name} style={coloursOf(card)} onFocusCapture={onUse}>
      {!isFirst && (
        <div className={styles.cut}>
          <span>
            ✂ {name} · {fmtWords(draftWords(card.draft))} words
          </span>
        </div>
      )}
      <div className={styles.partHead}>
        <span className={styles.dot} />
        <TitleField card={card} />
        <small>{chapters.find((c) => c.id === card.chapterId)?.title}</small>
      </div>
      <Page kind="part" editor={editor} onPassage={notes.point} />
    </article>
  );
}
