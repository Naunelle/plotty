import { useState } from "react";
import { NOTHING_SELECTED } from "../../model/selection.ts";
import { useStory } from "../../state/useProject.ts";

/** The scenes that are selected, whichever view they were selected in. */
export function useSelection() {
  const { cards } = useStory();
  const [{ ids, anchor }, select] = useState(NOTHING_SELECTED);
  return {
    // Undo can take a selected scene away.
    ids: ids.filter((id) => cards.some((c) => c.id === id)),
    anchor,
    select,
    clear: () => select(NOTHING_SELECTED),
  };
}
