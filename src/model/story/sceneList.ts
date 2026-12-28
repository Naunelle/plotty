/* Adding, changing and deleting scenes. */
import { Trait } from "../entity.ts";
import { filterKept } from "../lists.ts";
import { changeScenes, type Scene } from "../scene.ts";
import type { Card, Spot } from "../types.ts";
import { landing } from "./sceneMoves.ts";

export class SceneList<Self> extends Trait<{ cards: Card[] }, Self> {
  /** Makes the same change to each of these scenes. */
  change(ids: string[], change: (scene: Scene) => Scene): Self {
    const chosen = new Set(ids);
    return this.host.with({
      cards: changeScenes(this.data.cards, (scene) =>
        chosen.has(scene.data.id) ? change(scene) : scene,
      ),
    });
  }

  insert(card: Card, spot: Spot): Self {
    const { cards } = this.data;
    return this.host.with({ cards: cards.toSpliced(landing(cards, spot), 0, card) });
  }

  /** Adds a scene after the last one of its chapter. */
  add(card: Card): Self {
    const last = this.data.cards.findLast((c) => c.chapterId === card.chapterId);
    return this.insert(card, last ? { afterId: last.id } : {});
  }

  delete(ids: string[]): Self {
    return this.host.with({ cards: filterKept(this.data.cards, (c) => !ids.includes(c.id)) });
  }
}
