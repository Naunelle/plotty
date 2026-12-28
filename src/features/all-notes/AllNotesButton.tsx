import { useState } from "react";
import { Button } from "../../ui/Button.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import { AllNotes } from "./AllNotes.tsx";

export function AllNotesButton() {
  const [isOpen, setOpen] = useState(false);
  const { sceneWindow } = useWorkspace();
  return (
    <>
      <Button
        kind="bar"
        title="List every note on the text, thread note and tag note in the story"
        onClick={() => setOpen(true)}
      >
        All notes
      </Button>
      {isOpen && (
        <AllNotes
          onClose={() => setOpen(false)}
          onOpen={({ card }) => {
            setOpen(false);
            sceneWindow.open(card.id);
          }}
        />
      )}
    </>
  );
}
