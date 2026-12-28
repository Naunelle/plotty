/* The colours of scene cards. */
import { autoDistributeGaps } from "../cards.ts";
import { darkenHex } from "../colours.ts";
import { Trait, type Host } from "../entity.ts";
import type { Card, CardColours } from "../types.ts";
import type { SceneOrder } from "./sceneOrder.ts";

interface ColourConfig {
  order: Pick<SceneOrder<unknown>, "sort">;
  /** Placed scenes take the colours of their quarter of the chapter. */
  quarters: CardColours[];
  unplaced: CardColours;
  /** How much darker than its fill the edge of a scene with its own colour is. */
  ownEdge: number;
}

export class SceneColours<Self> extends Trait<{ cards: Card[] }, Self> {
  private readonly config: ColourConfig;

  constructor(host: Host<{ cards: Card[] }, Self>, config: ColourConfig) {
    super(host);
    this.config = config;
  }

  /** Which quarter of its chapter each placed scene is in, from 0. */
  quarters(): Map<string, number> {
    const placed = this.config.order.sort(
      this.data.cards.filter((c) => c.act),
      (c) => c.id,
    );
    const chapterIds = [...new Set(placed.map((c) => c.chapterId))];
    const gaps = chapterIds.map((id) =>
      autoDistributeGaps(placed.filter((c) => c.chapterId === id)),
    );
    return new Map(
      gaps.flatMap((gapOf) =>
        Object.entries(gapOf).map(([id, gap]): [string, number] => [id, Math.floor(gap / 2)]),
      ),
    );
  }

  /** The colours of every scene, by its id. */
  all(): Map<string, CardColours> {
    const { quarters, unplaced, ownEdge } = this.config;
    const quarterOf = this.quarters();
    const coloursOf = ({ id, customColor }: Card): CardColours =>
      customColor
        ? { fill: customColor, edge: darkenHex(customColor, ownEdge) }
        : (quarters[quarterOf.get(id) ?? -1] ?? unplaced);
    return new Map(this.data.cards.map((c) => [c.id, coloursOf(c)]));
  }
}
