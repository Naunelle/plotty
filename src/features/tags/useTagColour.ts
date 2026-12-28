import type { CSSProperties } from "react";
import { normColour } from "../../model/colours.ts";
import type { TagData } from "../../model/types.ts";
import { useLook } from "../../theme/looks.ts";

const NO_COLOUR = "#e6e4df";

export function useTagColour() {
  const look = useLook();
  return ({ colour }: TagData): CSSProperties => ({
    "--tag": look.shown(normColour(colour) ?? NO_COLOUR),
  });
}
