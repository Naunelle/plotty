import { useState } from "react";
import { draftToText } from "../../model/drafts.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";

interface RemovePartProps {
  part: { id: string; name: string };
  className: string;
}

/** A × that removes a part and keeps its chapters. It asks first if the part has a note. */
export function RemovePart({ part: { id, name }, className }: RemovePartProps) {
  const project = useProject();
  const { partNotes = {} } = useStory();
  const [isAsking, setAsking] = useState(false);
  const hasNote = draftToText(partNotes[id] ?? "").trim() !== "";
  const remove = () => project.update((story) => story.parts.delete(id));
  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={`Remove ${name}`}
        title="Remove this Part (the chapters and scenes are kept)"
        onClick={() => (hasNote ? setAsking(true) : remove())}
      >
        ×
      </button>
      {isAsking && (
        <Dialog
          title={`Remove “${name}”?`}
          onClose={() => setAsking(false)}
          actions={
            <>
              <Button onClick={() => setAsking(false)}>Cancel</Button>
              <Button kind="danger" onClick={remove}>
                Remove Part
              </Button>
            </>
          }
        >
          <p>This also removes its Jotter note. The chapters and scenes are kept.</p>
        </Dialog>
      )}
    </>
  );
}
