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

/** What is being added above the notes. */
type Adding = { kind: "tag"; anchor: string } | { kind: "detect" } | null;

/** Adding notes to one scene, and to the passage that is selected in its text. */
export function useNoteTools(card: Card, editor: Editor) {
  const project = useProject();
  const { notes } = useWorkspace();
  const [hint, setHint] = useState("");
  const [adding, setAdding] = useState<Adding>(null);
  const [fresh, setFresh] = useState<{ id: string; field: FirstField } | null>(null);

  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(""), HINT_MS);
    return () => clearTimeout(timer);
  }, [hint]);

  const passage = () => {
    const found = selectedPassage(editor.state);
    if (!("problem" in found)) return found;
    setHint(found.problem);
    return null;
  };
  const add = (details: Partial<Critique> = {}, field: FirstField = "text"): boolean => {
    const found = passage();
    if (!found) return false;
    const id = `n${uid()}`;
    markPassage(editor, found, id);
    project.update((s) =>
      s.scenes.change([card.id], ({ passageNotes }) =>
        passageNotes.add({ id, quote: found.quote, text: "", thread: "", ...details }),
      ),
    );
    setFresh({ id, field });
    notes.show(id);
    return true;
  };
  const startAdding = (what: Adding) => {
    setAdding(what);
    notes.open();
  };

  return {
    hint,
    adding,
    fresh,
    addNote: () => add(),
    addThreadNote: () => add({}, "thread"),
    addTag: (anchor?: string) => {
      const found = selectedPassage(editor.state);
      startAdding({ kind: "tag", anchor: anchor ?? ("quote" in found ? found.quote : "") });
    },
    detectTags: () => startAdding({ kind: "detect" }),
    doneAdding: () => setAdding(null),
    /** Gives a note the selected passage, in place of the one it lost. */
    reattach: (id: string) => {
      const found = passage();
      if (!found) return;
      markPassage(editor, found, id);
      project.update((s) =>
        s.scenes.change([card.id], ({ passageNotes }) =>
          passageNotes.change(id, { quote: found.quote }),
        ),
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
