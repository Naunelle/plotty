/* Scenes under the chapters they belong to. */
import type { Card, Chapter } from "./types.ts";

export interface SceneGroup {
  key: string;
  title: string;
  /** Null for scenes that belong to no chapter. */
  chapterId: string | null;
  placed: Card[];
  unplaced: Card[];
}

/** One group for each chapter, then one for scenes without a chapter if there are any. */
export function sceneGroups(cards: Card[], chapters: Chapter[]): SceneGroup[] {
  const known = new Set<string | null>(chapters.map((ch) => ch.id));
  const loose = cards.filter((c) => !known.has(c.chapterId));
  const group = (key: string, title: string, chapterId: string | null, scenes: Card[]) => ({
    key,
    title,
    chapterId,
    placed: scenes.filter((c) => c.act),
    unplaced: scenes.filter((c) => !c.act),
  });
  return [
    ...chapters.map((ch) =>
      group(
        ch.id,
        ch.title || "Untitled chapter",
        ch.id,
        cards.filter((c) => c.chapterId === ch.id),
      ),
    ),
    ...(loose.length ? [group("_none", "No chapter", null, loose)] : []),
  ];
}
