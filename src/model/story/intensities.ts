/* How strongly each thread is felt in each of its scenes. */
import { Trait, type Host } from "../entity.ts";
import { changeScenes } from "../scene.ts";
import type { Card, CardTag } from "../types.ts";

/** A scene's place in a thread. */
export interface ThreadPlace {
  cardId: string;
  thread: string;
}

interface IntensityConfig {
  step: number;
  /** What a link counts as until it is set. */
  unset: number;
  /** The nearest value that is allowed. */
  nearest: (value: number) => number;
}

export class Intensities<Self> extends Trait<{ cards: Card[] }, Self> {
  private readonly config: IntensityConfig;

  constructor(host: Host<{ cards: Card[] }, Self>, config: IntensityConfig) {
    super(host);
    this.config = config;
  }

  private change(places: ThreadPlace[], change: (now: number | undefined) => number): Self {
    const intensityOf = (tag: CardTag) => this.config.nearest(change(tag.intensity));
    return this.host.with({
      cards: changeScenes(this.data.cards, (scene) => {
        const own = places.filter((p) => p.cardId === scene.data.id).map((p) => p.thread);
        return scene.tags.change(
          (t) =>
            t.type === "Thread" && own.includes(t.note ?? "") && t.intensity !== intensityOf(t),
          (t) => ({ ...t, intensity: intensityOf(t) }),
        );
      }),
    });
  }

  set(places: ThreadPlace[], value: number): Self {
    return this.change(places, () => value);
  }

  /** Makes each a step stronger or weaker, starting from where it shows. */
  shift(places: ThreadPlace[], direction: 1 | -1): Self {
    const { step, unset } = this.config;
    return this.change(places, (now) => (now || unset) + direction * step);
  }
}
