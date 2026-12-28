import type { CSSProperties } from "react";
import { darkenHex } from "../../model/colours.ts";
import type { Stave } from "../../model/staves.ts";
import { useLook } from "../../theme/looks.ts";

const EDGE = 0.3;

/** CSS variables with the colour of a thread and of the edges on it. */
export function useStaveColours() {
  const look = useLook();
  return ({ colour }: Stave): CSSProperties => ({
    "--thread": look.shown(colour),
    "--thread-edge": look.shown(darkenHex(colour, EDGE)),
  });
}
