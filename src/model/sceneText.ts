/* Reading a scene's text. Callers choose which of its texts to read. */
import { draftToText } from "./drafts.ts";
import type { Card } from "./types.ts";
import { wholeWords } from "./wholeWords.ts";

export type SceneText = (card: Card) => string;

export const draftOf: SceneText = (card) => draftToText(card.draft);
export const summaryOf: SceneText = (card) => draftToText(card.text);

export function readScene(card: Card, texts: SceneText[] = [draftOf]): string {
  return texts
    .map((text) => text(card))
    .filter(Boolean)
    .join("\n");
}

/** The words around the first mention of something in a scene. */
export function refContext(
  card: Card,
  ref: string,
): { pre: string; hit: string; post: string } | null {
  const text = readScene(card).replace(/\s+/g, " ");
  const m = wholeWords([ref], "iu").exec(text);
  if (!m) return null;
  const end = m.index + m[0].length;
  return {
    pre: (m.index > 70 ? "\u2026" : "") + text.slice(Math.max(0, m.index - 70), m.index),
    hit: m[0],
    post: text.slice(end, end + 70) + (text.length > end + 70 ? "\u2026" : ""),
  };
}
