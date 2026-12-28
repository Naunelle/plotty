import type { StaveNote } from "../../model/staves.ts";

export const intensityText = ({ intensity }: StaveNote): string =>
  `intensity ${intensity ?? "not set"}`;
