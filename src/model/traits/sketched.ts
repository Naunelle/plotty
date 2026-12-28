import { Trait, type Host } from "../entity.ts";
import { decodeInk, encodeInk } from "../ideas.ts";
import type { InkStroke } from "../types.ts";

interface HasInk {
  /** The drawing, as one compact string. */
  ink: string;
}

interface SketchConfig {
  /** How long the drawing may get, in characters. */
  limit: number;
}

/** Something that can be drawn on. */
export class Sketched<Self> extends Trait<HasInk, Self> {
  private readonly config: SketchConfig;

  constructor(host: Host<HasInk, Self>, config: SketchConfig) {
    super(host);
    this.config = config;
  }

  strokes(): InkStroke[] {
    return decodeInk(this.data.ink);
  }

  private inkWith(stroke: InkStroke): string {
    return encodeInk([...this.strokes(), stroke]);
  }

  /** Whether there is room for one more stroke. */
  fits(stroke: InkStroke): boolean {
    return this.inkWith(stroke).length <= this.config.limit;
  }

  /** Adds a stroke. One that doesn't fit is left out, and the rest stays. */
  draw(stroke: InkStroke): Self {
    return this.fits(stroke) ? this.host.with({ ink: this.inkWith(stroke) }) : this.unchanged();
  }

  /** Lays other drawings over this one. If they don't all fit, none is added. */
  overlay(inks: string[]): Self {
    const ink = [this.data.ink, ...inks].filter(Boolean).join("/");
    return ink.length <= this.config.limit ? this.host.with({ ink }) : this.unchanged();
  }

  /** Takes away the last stroke. */
  takeBack(): Self {
    return this.host.with({ ink: encodeInk(this.strokes().slice(0, -1)) });
  }

  clear(): Self {
    return this.host.with({ ink: "" });
  }
}
