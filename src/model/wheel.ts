import { autoDistributeGaps, filterByChapter } from "./cards.ts";
import { Story } from "./story.ts";
import type { Card, ChapterScope, StoryState } from "./types.ts";
import { fmtWords } from "./words.ts";

export interface Wedge {
  card: Card;
  start: number;
  end: number;
  inner: number;
  outer: number;
}

export function wheelLayout(data: StoryState, scope: ChapterScope): Wedge[] {
  const cards = filterByChapter(data.cards, scope);
  const story = new Story(data);
  const placed = story.order.sort(
    cards.filter((c) => c.act),
    (c) => c.id,
  );
  const gaps = autoDistributeGaps(placed);
  const ring = Array.from({ length: 8 }, (_, i) => {
    const group = placed.filter((c) => gaps[c.id] === i);
    const first = -90 + i * 45 + (i === 0 ? 1.5 : 0);
    const span = (i === 0 || i === 7 ? 43.5 : 45) / group.length;
    return group.map((card, j) => ({
      card,
      start: first + j * span,
      end: first + (j + 1) * span,
      inner: 190,
      outer: 460,
    }));
  }).flat();
  const waiting = cards.filter((c) => !c.act);
  const width = Math.min(14, 340 / Math.max(1, waiting.length));
  return ring.concat(
    waiting.map((card, i) => {
      const mid = card.trackAngle ?? -90 + width * (i + 0.5);
      return { card, start: mid - width / 2, end: mid + width / 2, inner: 476, outer: 526 };
    }),
  );
}

export function point(radius: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180;
  return { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
}

export function sector({ start, end, inner, outer }: Wedge) {
  const a = point(outer, start),
    b = point(outer, end),
    c = point(inner, end),
    d = point(inner, start);
  return `M${a.x} ${a.y} A${outer} ${outer} 0 0 1 ${b.x} ${b.y} L${c.x} ${c.y} A${inner} ${inner} 0 0 0 ${d.x} ${d.y}Z`;
}

export function labelFor({ card, start, end }: Wedge) {
  const span = ((end - start) * Math.PI) / 180;
  const available = card.act ? 235 : 501 * span * 0.88;
  const height = card.act ? 488 * Math.sin(span / 2) : 30;
  const words = (card.title.trim() || "Untitled").split(/\s+/);
  for (const size of card.act ? [12, 11, 10, 9, 8] : [11]) {
    const limit = Math.max(4, Math.floor(available / (size * 0.56)));
    const rows: string[] = [];
    for (const word of words) {
      const last = rows.at(-1);
      if (last && last.length + word.length + 1 <= limit) rows[rows.length - 1] += " " + word;
      else rows.push(word);
    }
    if (!card.act) {
      return {
        size,
        rows: [rows[0], rows.slice(1).join(" ")]
          .filter(Boolean)
          .map((row) => (row.length > limit ? row.slice(0, limit - 1) + "…" : row)),
      };
    }
    if (rows.length * size * 1.25 <= height && rows.every((row) => row.length <= limit))
      return { size, rows };
  }
  return { size: 8, rows: [] };
}

/** Where the nth stamp goes: along the side of the wedge that is higher on the screen, from the outer edge in. */
export function stampPoint({ start, end, outer }: Wedge, n: number, rotation: number) {
  const height = (angle: number) => point(1, angle + rotation).y;
  const startIsHigher = height(start) <= height(end);
  const radius = outer - 13 - n * 19;
  const inset = Math.min(((13 / radius) * 180) / Math.PI, (end - start) / 2);
  return point(radius, startIsHigher ? start + inset : end - inset);
}

/** The scene one step along, stopping at the ends. With none chosen, a step goes to the near end. */
export function stepFrom(order: string[], current: string | undefined, by: 1 | -1) {
  const at = current === undefined ? -1 : order.indexOf(current);
  if (at < 0) return by > 0 ? order[0] : order.at(-1);
  return order[Math.min(order.length - 1, Math.max(0, at + by))];
}

/** Keeps the details of the chosen scenes open, or closes them if all of them already are. */
export const togglePins = (pinned: string[], chosen: string[]): string[] =>
  chosen.every((id) => pinned.includes(id))
    ? pinned.filter((id) => !chosen.includes(id))
    : [...new Set([...pinned, ...chosen])];

/** A scene's words and target, as its details show them. */
export function wordsLine({ words, wordTarget }: Pick<Card, "words" | "wordTarget">): string {
  if (words) return `${fmtWords(words)} words${wordTarget ? ` / ${fmtWords(wordTarget)}` : ""}`;
  return wordTarget ? `target ${fmtWords(wordTarget)} words` : "";
}
