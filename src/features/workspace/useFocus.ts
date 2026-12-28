import { useState } from "react";
import { useStory } from "../../state/useProject.ts";

/** The scene that was clicked last, in any view. */
export function useFocus() {
  const { cards } = useStory();
  const [id, focusOn] = useState<string | null>(null);
  return { scene: cards.find((c) => c.id === id) ?? null, focusOn };
}

export type Focus = ReturnType<typeof useFocus>;
