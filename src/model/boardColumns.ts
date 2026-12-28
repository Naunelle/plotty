/* The columns of the Overview: one for each chapter, then one for the unplaced scenes. */
import { inScope, scopeFirst } from "./cards.ts";
import { sceneGroups } from "./sceneGroups.ts";
import type { Story } from "./story.ts";
import type { Card, Chapter, ChapterScope } from "./types.ts";

export const UNPLACED_KEY = "_unplaced";

export interface BoardColumn {
  key: string;
  title: string;
  scenes: Card[];
  /** How a scene that is added here is placed. */
  act: number | null;
  /** The chapter of a scene that is added while there are no others here. */
  chapterId: string | null;
  /** Names each scene's chapter, where the column doesn't. */
  chapterOf?: (card: Card) => string;
  /** Takes in a scene that is dropped on the column, but not next to another scene. */
  drop: (story: Story, id: string) => Story;
}

/** The placed scenes of each chapter that shows. */
export function chapterColumns(
  cards: Card[],
  chapters: Chapter[],
  scope: ChapterScope,
): BoardColumn[] {
  return sceneGroups(cards, chapters).flatMap(({ key, title, chapterId, placed }) =>
    chapterId !== null && inScope(scope, chapterId)
      ? [
          {
            key,
            title,
            scenes: placed,
            act: 1,
            chapterId,
            drop: (story, id) => story.moves.append(id, chapterId, 1),
          },
        ]
      : [],
  );
}

/** The unplaced scenes of all the chapters that show. A scene that is dropped here keeps its chapter. */
export function unplacedColumn(
  cards: Card[],
  chapters: Chapter[],
  scope: ChapterScope,
): BoardColumn {
  const groups = sceneGroups(cards, chapters).filter((g) => inScope(scope, g.chapterId));
  const titles = new Map(groups.map((g) => [g.chapterId, g.title]));
  return {
    key: UNPLACED_KEY,
    title: "Unplaced",
    scenes: groups.flatMap((g) => g.unplaced),
    act: null,
    chapterId: scopeFirst(scope) ?? chapters[0]?.id ?? null,
    chapterOf: (card) => titles.get(card.chapterId) ?? "No chapter",
    drop: (story, id) => story.moves.relocate(id, { act: null }),
  };
}
