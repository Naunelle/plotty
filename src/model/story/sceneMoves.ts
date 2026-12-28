/* Moving scenes within the story. */
import { Trait, type Host } from "../entity.ts";
import type { Card, DropSpec, Spot } from "../types.ts";
import type { SceneOrder } from "./sceneOrder.ts";

type HasCards = { cards: Card[] };
type Side = "before" | "after";

interface MoveConfig {
  order: Pick<SceneOrder<unknown>, "placed">;
}

/** Where a scene goes in the list, once it has been taken out. */
export function landing(rest: Card[], { beforeId, afterId }: Spot): number {
  const at = rest.findIndex((c) => c.id === (beforeId || afterId));
  if (at < 0) return rest.length;
  return beforeId ? at : at + 1;
}

function relocated(cards: Card[], id: string, spec: DropSpec): Card[] {
  const card = cards.find((c) => c.id === id);
  if (!card || spec.beforeId === id || spec.afterId === id) return cards;
  const rest = cards.filter((c) => c !== card);
  const moved: Card = {
    ...card,
    act: spec.act,
    chapterId: spec.chapterId === undefined ? card.chapterId : spec.chapterId,
    ...(spec.act == null ? {} : { trackAngle: null }),
  };
  return rest.toSpliced(landing(rest, spec), 0, moved);
}

function dropped(cards: Card[], id: string, targetId: string, side: Side, act?: number | null) {
  const target = cards.find((c) => c.id === targetId);
  if (!target) return cards;
  return relocated(cards, id, {
    act: act === undefined ? (target.act ?? null) : act,
    chapterId: target.chapterId,
    ...(side === "before" ? { beforeId: targetId } : { afterId: targetId }),
  });
}

export class SceneMoves<Self> extends Trait<HasCards, Self> {
  private readonly config: MoveConfig;

  constructor(host: Host<HasCards, Self>, config: MoveConfig) {
    super(host);
    this.config = config;
  }

  relocate(id: string, spec: DropSpec): Self {
    return this.host.with({ cards: relocated(this.data.cards, id, spec) });
  }

  /** Drops a scene next to another, whose chapter it joins. It is placed like that scene, unless told how. */
  drop(id: string, targetId: string, side: Side, act?: number | null): Self {
    return this.host.with({ cards: dropped(this.data.cards, id, targetId, side, act) });
  }

  /** Moves a scene to the end of a chapter's placed or unplaced scenes. */
  append(id: string, chapterId: string, act: number | null): Self {
    const chapter = this.data.cards.filter((c) => c.chapterId === chapterId);
    const last = chapter.findLast((c) => !c.act === !act) ?? chapter.at(-1);
    return this.relocate(id, {
      act,
      chapterId,
      ...(last && last.id !== id ? { afterId: last.id } : {}),
    });
  }

  /** Makes two scenes change places in the list. Nothing else about them changes. */
  swap(id: string, otherId: string): Self {
    const { cards } = this.data;
    const [a, b] = [id, otherId].map((x) => cards.findIndex((c) => c.id === x));
    if (a < 0 || b < 0) return this.unchanged();
    return this.host.with({ cards: cards.with(a, cards[b]).with(b, cards[a]) });
  }

  /** Moves the chosen scenes one place through the story, keeping them together. */
  step(ids: string[], direction: 1 | -1): Self {
    const { order } = this.config;
    const chosen = new Set(ids);
    const queue = order.placed().filter((c) => chosen.has(c.id));
    if (direction > 0) queue.reverse();
    const side = direction > 0 ? "after" : "before";
    const cards = queue.reduce((now, { id }) => {
      const placed = order.placed(now);
      const neighbour = placed[placed.findIndex((c) => c.id === id) + direction];
      return neighbour && !chosen.has(neighbour.id) ? dropped(now, id, neighbour.id, side) : now;
    }, this.data.cards);
    return this.host.with({ cards });
  }

  /** Swaps a scene with its neighbour in the list. An unplaced scene is then placed like the one next to it. */
  nudge(id: string, direction: 1 | -1): Self {
    const { cards } = this.data;
    const from = cards.findIndex((c) => c.id === id);
    const to = from + direction;
    if (from < 0 || !cards[to]) return this.unchanged();
    const next = cards.with(from, cards[to]).with(to, cards[from]);
    const act = cards[from].act ?? (next[to - 1] ?? next[to + 1]).act;
    if (act != null && act !== cards[from].act) next[to] = { ...cards[from], act };
    return this.host.with({ cards: next });
  }
}
