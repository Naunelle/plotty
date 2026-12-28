import { useMemo } from "react";
import { Story } from "../../model/story.ts";
import type { Card } from "../../model/types.ts";
import { useStory } from "../../state/useProject.ts";
import { useLook } from "../../theme/looks.ts";

/** CSS variables with the colours of a scene's card, as the current look shows them. */
export function useShownColours() {
  const story = useStory();
  const look = useLook();
  const colours = useMemo(() => new Story(story).colours.all(), [story]);
  return ({ id }: Card) => {
    const own = colours.get(id);
    return own && { "--own": look.shown(own.fill), "--own-edge": look.shown(own.edge) };
  };
}
