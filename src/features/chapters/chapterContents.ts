import { draftToText, draftWords } from "../../model/drafts.ts";
import type { Card } from "../../model/types.ts";

/** What would be lost with a chapter. */
export function chapterContents(cards: Card[], chapterId: string) {
  const mine = cards.filter((c) => c.chapterId === chapterId);
  const sum = (count: (card: Card) => number) => mine.reduce((n, card) => n + count(card), 0);
  const threads = mine
    .flatMap((c) => c.tags)
    .flatMap((t) => (t.type === "Thread" && t.note ? [t.note] : []));
  return {
    scenes: mine.length,
    words: sum((c) => draftWords(c.draft)),
    notes: sum((c) => (draftToText(c.notes).trim() ? 1 : 0) + (c.critique?.length ?? 0)),
    threads: [...new Set(threads)],
  };
}
