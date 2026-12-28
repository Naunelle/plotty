import { flushSync } from "react-dom";
import type { Story } from "../../model/story.ts";
import type { Direction } from "../../model/story/bookOutline.ts";
import type { Band } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import type { MenuItem } from "../../ui/ContextMenu.tsx";

export interface Moves {
  step: (by: Direction) => void;
  items: MenuItem[];
}

const stepItems = (step: Moves["step"], at: number, count: number): MenuItem[] => [
  ...(at > 0 ? [{ label: "Move earlier", run: () => step(-1) }] : []),
  ...(at < count - 1 ? [{ label: "Move later", run: () => step(1) }] : []),
];

/** The id of the button that moves a chapter, or the band that a chapter is in. */
export const moveChapterId = (chapterId: string) => `move-chapter-${chapterId}`;
export const moveBandId = (band: Band) => `move-band-${band.chs[0]}`;

/** Moving chapters and parts without dragging. The focus stays on what moves. */
export function useBookMoves(bands: Band[]) {
  const project = useProject();
  const order = bands.flatMap((b) => b.chs);

  /** What moved can be drawn anew in another band, so the focus has to be put back. */
  const change = (buttonId: string, move: (story: Story) => Story) => {
    flushSync(() => project.update(move));
    document.getElementById(buttonId)?.focus();
  };

  return {
    ofChapter: (id: string, own: Band): Moves => {
      const buttonId = moveChapterId(id);
      const drag = { t: "ch", id } as const;
      const step = (by: Direction) => change(buttonId, (s) => s.outline.stepChapter(id, by));
      const others = bands.filter((b) => b.partId && b !== own);
      return {
        step,
        items: [
          ...stepItems(step, order.indexOf(id), order.length),
          ...others.map(({ key, name }) => ({
            label: `Move to ${name}`,
            run: () => change(buttonId, (s) => s.outline.drop(drag, { t: "band", key })),
          })),
          {
            label: "Start a new Part",
            run: () => change(buttonId, (s) => s.outline.drop(drag, { t: "new" })),
          },
          ...(own.partId
            ? [
                {
                  label: "Leave without a Part",
                  run: () => change(buttonId, (s) => s.outline.drop(drag, { t: "none" })),
                },
              ]
            : []),
        ],
      };
    },
    ofBand: (band: Band): Moves => {
      const step = (by: Direction) =>
        change(moveBandId(band), (s) => s.outline.stepBand(band.key, by));
      return { step, items: stepItems(step, bands.indexOf(band), bands.length) };
    },
  };
}
