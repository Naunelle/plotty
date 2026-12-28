/* The story's word goal, and how much of it each scene still has to supply. */
import { Trait } from "../entity.ts";
import { changeScenes } from "../scene.ts";
import type { Card, StoryState, WordStats } from "../types.ts";

const written = (c: Card) => c.words || 0;
const ownTarget = (c: Card) => c.wordTarget || 0;

export class WordBudget<Self> extends Trait<Pick<StoryState, "cards" | "wordGoal">, Self> {
  /** Works on any selection of the scenes. */
  stats(cards: Card[] = this.data.cards): WordStats {
    const goal = this.data.wordGoal ?? null;
    const total = cards.reduce((n, c) => n + written(c), 0);
    const unwritten = cards.filter((c) => !written(c));
    const automatic = unwritten.filter((c) => !ownTarget(c));
    const promised = unwritten.reduce((n, c) => n + ownTarget(c), 0);
    const remaining = Math.max(0, (goal || 0) - total);
    const autoEach = automatic.length ? Math.max(0, remaining - promised) / automatic.length : 0;
    return {
      total,
      goal,
      remaining,
      unwrittenCount: unwritten.length,
      autoCount: automatic.length,
      autoEach,
      writtenCount: cards.length - unwritten.length,
      targetOf: (c) => ownTarget(c) || (goal && !written(c) ? Math.round(autoEach) : null),
    };
  }

  /** The target of each of these scenes when the goal is divided equally. 0 without a goal. */
  equalShare(cards: Card[]): number {
    return cards.length ? Math.round((this.data.wordGoal ?? 0) / cards.length) : 0;
  }

  /** Gives these scenes the same target, or none. */
  setTargets(cards: Card[], target: number | null): Self {
    const chosen = new Set(cards.map((c) => c.id));
    return this.host.with({
      cards: changeScenes(this.data.cards, (scene) => {
        const { id, wordTarget = null } = scene.data;
        return chosen.has(id) && wordTarget !== target ? scene.with({ wordTarget: target }) : scene;
      }),
    });
  }
}

/** How many words there are up to and with each scene. */
export function runningTotals(cards: Card[]): number[] {
  let total = 0;
  return cards.map((c) => (total += written(c)));
}
