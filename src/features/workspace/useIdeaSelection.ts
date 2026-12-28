import { useState } from "react";
import type { ClickKeys } from "../../model/selection.ts";
import { useStory } from "../../state/useProject.ts";

/** The ideas that are selected, in the order they were chosen. */
export function useIdeaSelection() {
  const { ideas = [] } = useStory();
  const [kept, choose] = useState<string[]>([]);
  // Undo can take a selected idea away.
  const ids = kept.filter((id) => ideas.some((idea) => idea.id === id));
  return {
    ids,
    choose,
    clear: () => choose([]),
    /** Shift adds, as Cmd and Ctrl do, because cards can lie anywhere. */
    click: (id: string, { shiftKey, metaKey, ctrlKey }: ClickKeys) => {
      if (!shiftKey && !metaKey && !ctrlKey) choose([id]);
      else choose(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    },
  };
}
