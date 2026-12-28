import type { Editor } from "@tiptap/react";
import { useEffect, useState } from "react";
import { markPassage, selectedPassage } from "../../editor/passages.ts";
import { uid } from "../../model/id.ts";
import type { Card, Critique } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { useWorkspace } from "../workspace/workspace.ts";

const HINT_MS = 3000;

/** The part of a new note to fill in first. */
type FirstField = "text" | "thread";

type Adding = { kind: "tag"; anchor: string } | { kind: "detect" };

/** Adding notes to one scene, and to the passage that is selected in its text. */
export function useNoteTools(card: Card, getEditor: () => Editor | null) {
  const project = useProject();
  const { notes } = useWorkspace();
  const [hint, setHint] = useState("");
  /** What is being added above the notes, and to which scene. */
  const [adding, setAdding] = useState<{ cardId: string; what: Adding } | null>(null);
  const [fresh, setFresh] = useState<{ id: string; field: FirstField } | null>(null);

  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(""), HINT_MS);
    return () => clearTimeout(timer);
  }, [hint]);

  /** Highlights the selected words for a note, and gives them back. */
  const mark = (id: string): string | null => {
    const editor = getEditor();
    if (!editor) return null;
    const found = selectedPassage(editor.state);
    if ("problem" in found) {
      setHint(found.problem);
      return null;
    }
    markPassage(editor, found, id);
    return found.quote;
  };
  const add = (details: Partial<Critique> = {}, field: FirstField = "text"): boolean => {
    const id = `n${uid()}`;
    const quote = mark(id);
    if (!quote) return false;
    project.update((s) =>
      s.scenes.change([card.id], ({ passageNotes }) =>
        passageNotes.add({ id, quote, text: "", thread: "", ...details }),
      ),
    );
    setFresh({ id, field });
    notes.show(id);
    return true;
  };
  const startAdding = (what: Adding) => {
    setAdding({ cardId: card.id, what });
    notes.open();
  };

  return {
    hint,
    adding: adding?.cardId === card.id ? adding.what : null,
    fresh,
    addNote: () => add(),
    addThreadNote: () => add({}, "thread"),
    addTag: (anchor?: string) => {
      const editor = getEditor();
      const found = editor && selectedPassage(editor.state);
      const quote = found && "quote" in found ? found.quote : "";
      startAdding({ kind: "tag", anchor: anchor ?? quote });
    },
    detectTags: () => startAdding({ kind: "detect" }),
    doneAdding: () => setAdding(null),
    /** Gives a note the selected passage, in place of the one it lost. */
    reattach: (id: string) => {
      const quote = mark(id);
      if (!quote) return;
      project.update((s) =>
        s.scenes.change([card.id], ({ passageNotes }) => passageNotes.change(id, { quote })),
      );
      setHint("Note attached");
    },
    /** The comment on the link moves into the note. */
    markThread: (thread: string, comment: string) => {
      if (add({ thread, text: comment }))
        project.update((s) => s.threads.comment(card.id, thread, ""));
    },
  };
}

export type NoteTools = ReturnType<typeof useNoteTools>;
