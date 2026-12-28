import { Trait, type Host } from "../entity.ts";
import type { Sticker } from "../types.ts";

interface HasStickers {
  stickers?: Sticker[];
}

interface StickerConfig {
  /** The kind of sticker that can carry a label. */
  labelled: string;
}

export class Stickered<Self> extends Trait<HasStickers, Self> {
  private readonly config: StickerConfig;

  constructor(host: Host<HasStickers, Self>, config: StickerConfig) {
    super(host);
    this.config = config;
  }

  has(kind: string): boolean {
    return (this.data.stickers ?? []).some((s) => s.k === kind);
  }

  remove(kind: string): Self {
    return this.has(kind) ? this.toggle(kind) : this.unchanged();
  }

  clear(): Self {
    return this.data.stickers?.length ? this.host.with({ stickers: [] }) : this.unchanged();
  }

  /** Adds a sticker, or takes it off if it is there. */
  toggle(kind: string, label = ""): Self {
    const list = this.data.stickers ?? [];
    const others = list.filter((s) => s.k !== kind);
    if (others.length < list.length) return this.host.with({ stickers: others });
    const l = kind === this.config.labelled ? label.trim() : "";
    return this.host.with({ stickers: [...list, l ? { k: kind, l } : { k: kind }] });
  }
}
