import { Button } from "../../ui/Button.tsx";
import { AllNotesButton } from "../all-notes/AllNotesButton.tsx";
import { useWorkspace } from "../workspace/workspace.ts";

export function WorkspaceButtons() {
  const { colours, filters } = useWorkspace();
  return (
    <>
      <Button
        kind="bar"
        title="Clear every filter and dimming: tag filter and stamp dimming"
        onClick={filters.clear}
      >
        Clear filters
      </Button>
      <Button
        kind="bar"
        aria-pressed={colours.isOpen}
        title="Show or hide the Colours window: recolour scenes, chapters and text"
        onClick={colours.toggle}
      >
        Colours
      </Button>
      <AllNotesButton />
    </>
  );
}
