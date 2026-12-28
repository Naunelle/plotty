/* The outline of the book: its chapters in bands, one for each part and for chapters without one. */
import { Trait, type Host } from "../entity.ts";
import { structureBands, structureDrop } from "../structure.ts";
import type { Band, BandDrag, BandTarget, StoryState } from "../types.ts";

/** One place earlier or later in the book. */
export type Direction = -1 | 1;

export interface ChapterSize {
  placed: number;
  unplaced: number;
  words: number;
}

interface BookOutlineConfig {
  /** The name of a new part, from its number. */
  partName: (n: number) => string;
}

type HasOutline = Pick<StoryState, "chapters" | "parts" | "partNotes" | "cards">;

export class BookOutline<Self> extends Trait<HasOutline, Self> {
  private readonly config: BookOutlineConfig;

  constructor(host: Host<HasOutline, Self>, config: BookOutlineConfig) {
    super(host);
    this.config = config;
  }

  bands(): Band[] {
    return structureBands(this.data.chapters, this.data.parts);
  }

  /** The scenes and words of every chapter, by its id. */
  sizes(): Map<string, ChapterSize> {
    const sizes = new Map(
      this.data.chapters.map((c) => [c.id, { placed: 0, unplaced: 0, words: 0 }]),
    );
    for (const { chapterId, act, words } of this.data.cards) {
      const size = sizes.get(chapterId ?? "");
      if (!size) continue;
      size[act ? "placed" : "unplaced"] += 1;
      size.words += words || 0;
    }
    return sizes;
  }

  /** Moves a chapter or a part. A part without chapters goes, with its note. */
  drop(drag: BandDrag, target: BandTarget): Self {
    const before = this.bands();
    const bands = structureDrop(before, drag, target, this.freeName());
    if (bands === before) return this.unchanged();
    const { chapters, partNotes = {} } = this.data;
    const byId = new Map(chapters.map((c) => [c.id, c]));
    const parts = bands.flatMap(({ partId, name, chs }) =>
      partId ? [{ id: partId, name: name ?? "", chapterIds: chs }] : [],
    );
    return this.host.with({
      chapters: bands.flatMap((b) => b.chs.flatMap((id) => byId.get(id) ?? [])),
      parts,
      partNotes: Object.fromEntries(
        Object.entries(partNotes).filter(([id]) => parts.some((p) => p.id === id)),
      ),
    });
  }

  /** Moves a chapter past the next one, or over the edge of its part into the next part. */
  stepChapter(id: string, by: Direction): Self {
    const bands = this.bands();
    const at = bands.findIndex((b) => b.chs.includes(id));
    if (at < 0) return this.unchanged();
    const target = by < 0 ? earlier(bands, at, id) : later(bands, at, id);
    return target ? this.drop({ t: "ch", id }, target) : this.unchanged();
  }

  /** Moves a band past the next one. */
  stepBand(key: string, by: Direction): Self {
    const bands = this.bands();
    const at = bands.findIndex((b) => b.key === key);
    const [first, second] = by < 0 ? [bands[at - 1], bands[at]] : [bands[at], bands[at + 1]];
    if (!first || !second) return this.unchanged();
    return this.drop({ t: "part", key: second.key }, { t: "band", key: first.key });
  }

  private freeName(): string {
    const parts = this.data.parts ?? [];
    let n = parts.length + 1;
    while (parts.some((p) => p.name === this.config.partName(n))) n++;
    return this.config.partName(n);
  }
}

function earlier(bands: Band[], at: number, id: string): BandTarget | null {
  const { chs } = bands[at];
  const i = chs.indexOf(id);
  if (i > 0) return { t: "card", id: chs[i - 1] };
  return at > 0 ? { t: "band", key: bands[at - 1].key } : null;
}

function later(bands: Band[], at: number, id: string): BandTarget | null {
  const { key, chs } = bands[at];
  const i = chs.indexOf(id);
  if (i + 2 < chs.length) return { t: "card", id: chs[i + 2] };
  if (i + 1 < chs.length) return { t: "band", key };
  return at + 1 < bands.length ? { t: "card", id: bands[at + 1].chs[0] } : null;
}
