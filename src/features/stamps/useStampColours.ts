import type { CSSProperties } from "react";
import type { StickerType } from "../../model/types.ts";
import { useLook } from "../../theme/looks.ts";

export function useStampColours() {
  const look = useLook();
  return ({ c, bg }: StickerType): CSSProperties => ({
    "--stamp": look.shown(c),
    "--stamp-bg": look.shown(bg),
  });
}
