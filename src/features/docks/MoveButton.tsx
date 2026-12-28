import type { DockSide } from "../../model/dockSides.ts";
import { Button } from "../../ui/Button.tsx";
import { useIsNarrow } from "./useIsNarrow.ts";

const TO: Record<DockSide, { label: string; sign: string }> = {
  right: { label: "Move to the bottom", sign: "⤓" },
  bottom: { label: "Move to the right", sign: "⇥" },
};

/** Moves a panel between the right of the view and below it. */
export function MoveButton({ side, onMove }: { side: DockSide; onMove: () => void }) {
  const isNarrow = useIsNarrow();
  const { label, sign } = TO[side];
  return (
    <Button
      aria-label={label}
      title={isNarrow ? "This window is too narrow for a panel at the right" : label}
      disabled={isNarrow}
      onClick={onMove}
    >
      {sign}
    </Button>
  );
}
