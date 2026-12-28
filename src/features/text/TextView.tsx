import type { Editor } from "@tiptap/react";
import { useState } from "react";
import { blankCard, scopeFirst } from "../../model/cards.ts";
import { draftWords } from "../../model/drafts.ts";
import { fmtWords } from "../../model/words.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { MOD_NAME } from "../../ui/keys.ts";
import { ResizeEdge } from "../../ui/ResizeEdge.tsx";
import { useSize } from "../../ui/useSize.ts";
import { TEXT_LIST_WIDTH, textListWidthSetting } from "../../storage/settings.ts";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { ImportManuscript } from "../manuscript/ImportManuscript.tsx";
import { TagFilterNote } from "../tags/TagFilterNote.tsx";
import type { ViewProps } from "../views/views.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { ImportText } from "./ImportText.tsx";
import { SceneText } from "./SceneText.tsx";
import { ScenesText } from "./ScenesText.tsx";
import { TextList } from "./TextList.tsx";
import styles from "./TextView.module.css";
import { useTextRows } from "./useTextRows.ts";

/** Tiptap's own command waits for the next frame, and would lose what is typed until then. */
const startWriting = (editor: Editor) => editor.view.focus();

/** Every scene listed beside a page for its text. */
export function TextView({ name, scope }: ViewProps) {
  const project = useProject();
  const { cards, chapters } = useStory();
  const { colours } = useWorkspace();
  const rows = useTextRows(scope);
  const listWidth = useSize(textListWidthSetting);
  const [isPasting, setPasting] = useState(false);
  const [isImporting, setImporting] = useState(false);
  const { scenes, current, opened } = rows;

  /** A new scene is placed if the last one of its chapter is. */
  const add = (chapterId: string) => {
    const last = cards.findLast((c) => c.chapterId === chapterId);
    const card = blankCard({ title: "New Card", chapterId, act: last?.act ?? null });
    project.update((s) => s.scenes.add(card));
    rows.openOnly(card.id);
  };
  const firstChapter = scopeFirst(scope) ?? chapters.at(0)?.id;

  return (
    <section className={styles.view} aria-label={name} data-fill-window>
      <TagFilterNote />
      <HelpNote>
        Write or paste each scene's text here. The list follows story order and uses the same titles
        as the Wheel. The text is saved with your project and stays on this device. Click a scene's
        title, in the list or above its text, to rename it. Drag the divider to change the width of
        the list. {MOD_NAME}+click or Shift+click more scenes to read and write them one after
        another. A thin Stamps strip under the scene's title shows its stamps; + Stamp adds one.
        Highlight a passage and press + Add note to comment on it, link it to a thread or tag the
        scene; the notes are listed beside the text, numbered to match. Colours shows or hides the
        floating Colours window: drag it anywhere, and click a colour to apply it to the selected
        text (or switch it to Scene to recolour scenes).
      </HelpNote>
      <div className={styles.bar}>
        <span>
          Total <b>{fmtWords(scenes.reduce((sum, c) => sum + draftWords(c.draft), 0))}</b> words
        </span>
        <Button aria-expanded={isPasting} onClick={() => setPasting(!isPasting)}>
          {isPasting ? "Close import" : "Import text"}
        </Button>
        <Button
          title="Bring in a compiled Scrivener file, or one file per scene"
          onClick={() => setImporting(true)}
        >
          Import from Scrivener
        </Button>
        <Button
          title="Show or hide the Colours window (text and scene colours)"
          onClick={colours.toggle}
        >
          {colours.isOpen ? "Hide colours" : "Show colours"}
        </Button>
      </div>
      {isPasting && <ImportText onClose={() => setPasting(false)} />}
      {isImporting && <ImportManuscript onClose={() => setImporting(false)} />}
      {current ? (
        <div className={styles.columns}>
          <TextList rows={rows} width={listWidth.size} onAdd={add} />
          <ResizeEdge label="Width of the list" grows="right" {...TEXT_LIST_WIDTH} {...listWidth} />
          {opened.length > 1 ? (
            <ScenesText cards={opened} />
          ) : (
            <SceneText key={current.id} card={current} onReady={startWriting} />
          )}
        </div>
      ) : (
        <p className={styles.none}>
          No scenes yet.{" "}
          {firstChapter && <Button onClick={() => add(firstChapter)}>+ Add scene</Button>}
        </p>
      )}
    </section>
  );
}
