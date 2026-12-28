/* Scenes as plain data: blank and starter scenes, and which chapters are in view. */
import { uid } from "./id.ts";
import { stickersOf } from "./stickers.ts";
import type { Card, Chapter, ChapterScope } from "./types.ts";

export const GENERIC_PLACEHOLDER = "What change turns the plot?";

export function blankCard(over: Partial<Card>): Card {
  return {
    id: over.id ?? uid(),
    act: null,
    gapIndex: null,
    chapterId: null,
    title: "",
    text: "",
    notes: "",
    tags: [],
    placeholder: GENERIC_PLACEHOLDER,
    customColor: null,
    major: false,
    ...over,
  };
}

export function freshDefaultChapters(): Chapter[] {
  return [{ id: uid(), title: "Chapter 1" }];
}

/** The scenes a new chapter starts with, and the question each one asks. */
const STARTER_QUESTIONS = new Map([
  ["Beginning", "What is the status quo before the story begins?"],
  ["Inciting Incident", "What event disrupts the status quo and sets the story in motion?"],
  ["Rising Action", "What complications escalate the conflict?"],
  ["Climax", "What is the peak confrontation or decision?"],
  ["Falling Action", "What are the immediate consequences of the climax?"],
  ["Resolution", "How does the story settle?"],
  ["Loose Ends", "What threads resolve or remain deliberately open?"],
]);

export function freshDefaultCards(chapterId: string): Card[] {
  return [...STARTER_QUESTIONS].map(([title, placeholder]) =>
    blankCard({ title, placeholder, act: 1, chapterId }),
  );
}

/** Whether a scene is a starter scene that nobody has touched. */
export function isStarter(c: Card): boolean {
  return (
    STARTER_QUESTIONS.get(c.title) === c.placeholder &&
    c.act === 1 &&
    c.gapIndex == null &&
    !c.text &&
    !c.notes &&
    !c.draft &&
    !c.tags?.length &&
    !c.customColor &&
    !c.major &&
    !c.critique?.length &&
    !c.words &&
    !c.wordTarget &&
    !stickersOf(c).length
  );
}

export const scopeIds = (f: ChapterScope): string[] | null =>
  f === "all" || f == null ? null : Array.isArray(f) ? f : [f];

export const inScope = (f: ChapterScope, id: string | null): boolean => {
  const ids = scopeIds(f);
  return !ids || (id !== null && ids.includes(id));
};

export const scopeFirst = (f: ChapterScope): string | null => scopeIds(f)?.[0] || null;

export const scopeSingle = (f: ChapterScope): string | null => {
  const ids = scopeIds(f);
  return ids?.length === 1 ? ids[0] : null;
};

export const scopeOf = (ids: string[]): string | string[] =>
  ids.length === 0 ? "all" : ids.length === 1 ? ids[0] : ids;

export const scopeWithout = (f: ChapterScope, id: string): string | string[] =>
  scopeOf((scopeIds(f) ?? []).filter((x) => x !== id));

export function filterByChapter(cards: Card[], scope: ChapterScope): Card[] {
  return scope === "all" ? cards : cards.filter((c) => inScope(scope, c.chapterId));
}

/** Shares scenes evenly between the eight gaps of the wheel. The first gaps take any extra. */
export function autoDistributeGaps(cards: Card[]): Record<string, number> {
  const base = Math.floor(cards.length / 8);
  const extra = cards.length % 8;
  const gaps = Array.from({ length: 8 }, (_, gap) =>
    Array<number>(base + (gap < extra ? 1 : 0)).fill(gap),
  ).flat();
  return Object.fromEntries(cards.map((c, i) => [c.id, gaps[i]]));
}
