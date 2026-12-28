import { useState } from "react";
import { Button } from "../../ui/Button.tsx";
import type { ListedNote } from "../../model/allNotes.ts";
import type { Card } from "../../model/types.ts";
import { takesTextPanel } from "../text/textPanelViews.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { AllNotes } from "./AllNotes.tsx";

export interface OpenNoteProps {
  /** The view that is open. */
  view: string;
  onOpenView: (view: string, card: Card) => void;
}

/** Lists every note. Choosing one opens its scene's text, beside the view or else in Text. */
export function AllNotesButton({ view, onOpenView }: OpenNoteProps) {
  const [isOpen, setOpen] = useState(false);
  const { focus, selection, notes, textPanel } = useWorkspace();
  const open = ({ id, card }: ListedNote) => {
    setOpen(false);
    focus.focusOn(card.id);
    selection.select({ ids: [card.id], anchor: card.id });
    notes.setFilter("all");
    notes.show(id);
    if (takesTextPanel(view)) textPanel.open();
    onOpenView(takesTextPanel(view) ? view : "Text", card);
  };
  return (
    <>
      <Button
        kind="bar"
        title="List every note on the text, thread note and tag note in the story"
        onClick={() => setOpen(true)}
      >
        All notes
      </Button>
      {isOpen && <AllNotes onClose={() => setOpen(false)} onOpen={open} />}
    </>
  );
}
