import { Button } from "../../ui/Button.tsx";
import { AllNotesButton, type OpenNoteProps } from "../all-notes/AllNotesButton.tsx";
import { useWorkspace } from "../workspace/workspace.ts";

export function WorkspaceButtons(props: OpenNoteProps) {
  const { colours, filters, find } = useWorkspace();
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
      <AllNotesButton {...props} />
      <Button
        kind="bar"
        aria-pressed={find.isOpen}
        title="Find and replace across titles, text, notes, names and ideas"
        onClick={find.toggle}
      >
        Find & replace
      </Button>
    </>
  );
}
