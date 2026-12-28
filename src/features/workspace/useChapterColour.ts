import type { CSSProperties } from "react";
import { darkenHex, normColour } from "../../model/colours.ts";
import { useStory } from "../../state/useProject.ts";
import { useLook } from "../../theme/looks.ts";

/** CSS variables with the colour that the writer gave a chapter, if any. */
export function useChapterColour() {
  const { chapterColors = {} } = useStory();
  const look = useLook();
  return (id: string): CSSProperties => {
    const colour = normColour(chapterColors[id]);
    if (!colour) return {};
    return {
      "--chapter": look.shown(colour),
      "--chapter-edge": look.shown(darkenHex(colour, 0.2)),
      "--chapter-text": "var(--ink)",
    };
  };
}
