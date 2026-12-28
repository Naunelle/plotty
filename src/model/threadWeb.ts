/* Where the lines and dots of Web go. A line is a thread, and a dot is a scene. */
import type { Thread } from "./thread.ts";
import type { ThreadStop } from "./traits/stops.ts";

const FIRST = { x: 90, y: 50 };
const GAP = { x: 140, y: 64 };
const LEAST_WIDTH = 680;
const BELOW = 40;

interface WebDot {
  cardId: string;
  title: string;
  x: number;
  y: number;
  /** The threads that meet here, and what the scene is to each. */
  meets: { thread: Thread; stop: ThreadStop }[];
}

interface WebLine {
  thread: Thread;
  /** The height of its row. */
  y: number;
  dots: WebDot[];
}

interface ThreadWeb {
  lines: WebLine[];
  dots: WebDot[];
  width: number;
  height: number;
}

const rowOf = (thread: Thread) => FIRST.y + thread.data.lane * GAP.y;

/** Scenes go from left to right by their position. Where threads meet is halfway between their rows. */
export function threadWeb(threads: Thread[], positions: Record<string, number>): ThreadWeb {
  const met = new Map<string, WebDot["meets"]>();
  for (const thread of threads)
    for (const stop of thread.stops.list()) {
      const meets = met.get(stop.cardId) ?? [];
      // Old files can link a scene to the same thread twice.
      if (!meets.some((m) => m.thread === thread)) meets.push({ thread, stop });
      met.set(stop.cardId, meets);
    }
  const dots = [...met]
    .sort(([a], [b]) => positions[a] - positions[b])
    .map(([cardId, meets], i) => ({
      cardId,
      title: meets[0].stop.title,
      x: FIRST.x + i * GAP.x,
      y: meets.reduce((sum, { thread }) => sum + rowOf(thread), 0) / meets.length,
      meets,
    }));
  return {
    lines: threads.map((thread) => ({
      thread,
      y: rowOf(thread),
      dots: dots.filter((dot) => dot.meets.some((m) => m.thread === thread)),
    })),
    dots,
    width: Math.max(LEAST_WIDTH, FIRST.x * 2 + Math.max(0, dots.length - 1) * GAP.x),
    height: Math.max(FIRST.y, ...threads.map(rowOf)) + BELOW,
  };
}
