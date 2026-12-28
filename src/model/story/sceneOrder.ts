/* The order in which scenes are told. */
import { Trait } from "../entity.ts";
import type { Card, Chapter } from "../types.ts";

interface HasScenes {
  cards: Card[];
  chapters: Chapter[];
}

export class SceneOrder<Self> extends Trait<HasScenes, Self> {
  /** The placed scenes, chapter by chapter. Works on any selection of the scenes. */
  placed(cards: Card[] = this.data.cards): Card[] {
    const { chapters } = this.data;
    const placed = cards.filter((c) => c.act);
    return chapters.length
      ? chapters.flatMap((ch) => placed.filter((c) => c.chapterId === ch.id))
      : placed;
  }

  /** Each scene's position: placed scenes first, then the rest. */
  positions(cards: Card[] = this.data.cards): Record<string, number> {
    const ids = new Set([...this.placed(cards), ...cards].map((c) => c.id));
    return Object.fromEntries([...ids].map((id, i) => [id, i]));
  }

  /** Each scene in story order, with its chapter's title and its number in that chapter. */
  places(): Map<string, { chapter: string; number: number }> {
    const { cards, chapters } = this.data;
    const titles = new Map(chapters.map((ch) => [ch.id, ch.title || "Untitled chapter"]));
    const counts = new Map<string | null, number>();
    return new Map(
      this.sort(cards, (c) => c.id).map(({ id, chapterId }) => {
        const known = chapterId !== null && titles.has(chapterId) ? chapterId : null;
        const number = (counts.get(known) ?? 0) + 1;
        counts.set(known, number);
        return [id, { chapter: titles.get(known ?? "") ?? "No chapter", number }];
      }),
    );
  }

  /** Sorts anything that belongs to a scene. Unknown scenes go last. */
  sort<T>(items: T[], sceneOf: (item: T) => string): T[] {
    const positions = this.positions();
    const at = (item: T) => positions[sceneOf(item)] ?? Infinity;
    return [...items].sort((a, b) => (at(a) === at(b) ? 0 : at(a) - at(b)));
  }

  /** Puts a thread's steps in order and numbers them from 1. */
  number<T extends { cardId: string }>(steps: T[]): (T & { step: number })[] {
    return this.sort(steps, (s) => s.cardId).map((s, i) => ({ ...s, step: i + 1 }));
  }
}
