import { useMemo } from "react";
import type { PassageLooks } from "../../editor/passages.ts";
import { kindOf } from "../../model/sceneNotes.ts";
import type { Card } from "../../model/types.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { useThreadColours } from "../workspace/useThreadColours.ts";

/** How the text shows the passages of a scene's notes. */
export function usePassageLooks({ critique }: Card): PassageLooks {
  const { filter, selected } = useWorkspace().notes;
  const colours = useThreadColours();
  return useMemo(
    () =>
      new Map(
        critique?.map((note) => [
          note.id,
          {
            colour: colours.get(note.thread) ?? null,
            isSelected: note.id === selected,
            isDimmed: !filter.kinds.includes(kindOf(note)),
          },
        ]),
      ),
    [critique, colours, selected, filter],
  );
}
