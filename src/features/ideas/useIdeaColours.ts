import { darkenHex } from "../../model/colours.ts";
import { ideaType } from "../../model/ideas.ts";
import type { IdeaData } from "../../model/types.ts";
import { useLook } from "../../theme/looks.ts";

/** CSS variables with the colours of an idea, or of a type of idea. */
export function useIdeaColours() {
  const look = useLook();
  return ({ type, colour }: Pick<IdeaData, "type"> & Partial<IdeaData>) => {
    const { c, i } = ideaType(type);
    const fill = colour || c;
    return {
      "--own": look.shown(fill),
      "--own-edge": look.shown(darkenHex(fill, 0.25)),
      "--own-ink": look.shown(i),
    };
  };
}
