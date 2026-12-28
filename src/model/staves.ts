/* Where everything in Staves goes. A stave is a thread, and a note is a scene in it. */
import { filterByChapter } from "./cards.ts";
import { INTENSITY, toIntensity } from "./intensity.ts";
import type { Story } from "./story.ts";
import type { ThreadPlace } from "./story/intensities.ts";
import { THREAD_ROLES } from "./thread.ts";
import type { Card, ChapterScope } from "./types.ts";

const LEFT = 150;
const TOP = 56;
const COLUMN = 44;
const LEAST_WIDTH = 680;
const RIGHT = 30;
/** From one stave to the next, and from one line of a stave to the next. */
const STAVE = 78;
const LINE = 8;
const LINES = 5;
const ENERGY = { above: 6, height: 70, below: 50 };

/** When a scene is linked to a thread twice, the later role in this list counts. */
const ROLE_RANK = [THREAD_ROLES.middle, THREAD_ROLES.first, THREAD_ROLES.last];

export interface StaveNote extends ThreadPlace {
  title: string;
  role: string;
  /** Null until the writer sets it. */
  intensity: number | null;
  /** The scene's place from the left, from 0. */
  column: number;
  x: number;
  y: number;
}

export interface Stave {
  name: string;
  colour: string;
  /** The height of each line, from the top. */
  lines: number[];
  notes: StaveNote[];
}

interface Column {
  card: Card;
  x: number;
}

interface ChapterSpan {
  title: string;
  /** Its left edge, and the room for its title. */
  start: number;
  width: number;
}

export interface StaveChart {
  columns: Column[];
  chapters: ChapterSpan[];
  staves: Stave[];
  energy: { top: number; bottom: number; points: { x: number; y: number }[] };
  width: number;
  height: number;
}

const xOf = (column: number) => LEFT + column * COLUMN;
const isLink = ({ type }: { type: string }) => type === "Thread";

/** What a scene is to a thread, or null when it isn't in it. */
function linkOf({ tags }: Card, thread: string) {
  const links = tags.filter((t) => isLink(t) && (t.note ?? "") === thread);
  if (!links.length) return null;
  const roles = links.map((t) => t.role ?? "");
  return {
    role: ROLE_RANK.findLast((role) => roles.includes(role)) ?? roles[0],
    intensity: links.find((t) => t.intensity)?.intensity ?? null,
  };
}

/** Neighbouring scenes of one chapter are under one title. */
function chapterSpans(columns: Column[], titleOf: (card: Card) => string): ChapterSpan[] {
  const spans: { card: Card; first: number; last: number }[] = [];
  for (const { card, x } of columns) {
    const span = spans.at(-1);
    if (span && span.card.chapterId === card.chapterId) span.last = x;
    else spans.push({ card, first: x, last: x });
  }
  return spans.map(({ card, first, last }) => ({
    title: titleOf(card),
    start: first - COLUMN / 2,
    width: last - first + COLUMN,
  }));
}

/** The staves of the threads that have scenes in the chosen chapters. */
export function staveChart(story: Story, scope: ChapterScope): StaveChart {
  const { cards, threads } = story.data;
  const places = story.order.places();
  const scenes = filterByChapter(
    story.order.sort(cards, (c) => c.id),
    scope,
  );
  const columns = scenes.map((card, i) => ({ card, x: xOf(i) }));
  const linked = new Set(scenes.flatMap((c) => c.tags.filter(isLink).map((t) => t.note ?? "")));
  // Old files can link scenes to a thread that isn't in the list.
  const names = [...new Set([...threads, ...linked])].filter((name) => linked.has(name));

  const staves = names.map((name, row): Stave => {
    const top = TOP + row * STAVE;
    const lines = Array.from({ length: LINES }, (_, i) => top + i * LINE);
    return {
      name,
      colour: story.threads.colourOf(name),
      lines,
      notes: columns.flatMap(({ card, x }, column) => {
        const link = linkOf(card, name);
        if (!link) return [];
        const height = (link.intensity ?? INTENSITY.unset) - INTENSITY.lowest;
        const y = lines[LINES - 1] - height * LINE;
        return [{ cardId: card.id, thread: name, title: card.title, ...link, column, x, y }];
      }),
    };
  });

  const top = TOP + staves.length * STAVE + ENERGY.above;
  const bottom = top + ENERGY.height;
  const sums = columns.map((_, column) =>
    staves
      .flatMap((s) => s.notes.filter((n) => n.column === column))
      .reduce((sum, { intensity }) => sum + (intensity ?? INTENSITY.unset), 0),
  );
  const highest = Math.max(1, ...sums);
  return {
    columns,
    chapters: chapterSpans(columns, (card) => places.get(card.id)?.chapter ?? ""),
    staves,
    energy: {
      top,
      bottom,
      points: sums.map((sum, i) => ({ x: xOf(i), y: bottom - (sum / highest) * ENERGY.height })),
    },
    width: Math.max(LEAST_WIDTH, LEFT + columns.length * COLUMN + RIGHT),
    height: bottom + ENERGY.below,
  };
}

/** The intensity of a note at this height of its stave. */
export const intensityAt = ({ lines }: Stave, y: number): number =>
  toIntensity(INTENSITY.lowest + (lines[LINES - 1] - y) / LINE);

/** Where the line that moves while playing is after so many beats. */
export const xAtBeat = xOf;

export const isSameNote = (a: ThreadPlace, b: ThreadPlace): boolean =>
  a.cardId === b.cardId && a.thread === b.thread;
