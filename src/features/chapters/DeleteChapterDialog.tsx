import { useState } from "react";
import { chapterContents } from "./chapterContents.ts";
import type { Card, Chapter } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./ChapterBar.module.css";

interface DeleteChapterDialogProps {
  chapter: Chapter;
  cards: Card[];
  onDownload: () => void;
  onDelete: () => void;
  onClose: () => void;
}

const plural = (n: number, noun: string) => `${fmtWords(n)} ${noun}${n === 1 ? "" : "s"}`;

/** A chapter with scenes is deleted only after typing its name. */
export function DeleteChapterDialog({
  chapter,
  cards,
  onDownload,
  onDelete,
  onClose,
}: DeleteChapterDialogProps) {
  const [typed, setTyped] = useState("");
  const [isSaved, setSaved] = useState(false);
  const name = chapter.title || "Untitled chapter";
  const { scenes, words, notes, threads } = chapterContents(cards, chapter.id);
  const canDelete = scenes === 0 || typed.trim().toLowerCase() === name.trim().toLowerCase();

  return (
    <Dialog
      title={`Delete “${name}”?`}
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button kind="danger" disabled={!canDelete} onClick={onDelete}>
            Delete chapter
          </Button>
        </>
      }
    >
      <p className={styles.loss}>
        {scenes === 0 ? (
          "This chapter has no scenes."
        ) : (
          <>
            This will permanently remove <b>{plural(scenes, "scene")}</b>,{" "}
            <b>{plural(words, "word")}</b> of draft text, and <b>{plural(notes, "note")}</b> (jotter
            entries and notes on the text).
          </>
        )}
      </p>
      {threads.length > 0 && (
        <p>
          Threads that run through it: <b>{threads.join(", ")}</b>. Their continuity may break.
        </p>
      )}
      <p>
        Undo brings the chapter back straight afterwards, but not once you close or reload this
        page.
      </p>
      {scenes > 0 && (
        <>
          <p>
            <Button
              onClick={() => {
                onDownload();
                setSaved(true);
              }}
            >
              Download a copy of the story first
            </Button>
            {isSaved && <span className={styles.downloaded}>Copy downloaded</span>}
          </p>
          <label>
            Type the chapter name to confirm: <b>{name}</b>
            <input
              className={styles.confirm}
              value={typed}
              placeholder={name}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && canDelete) onDelete();
              }}
            />
          </label>
        </>
      )}
    </Dialog>
  );
}
