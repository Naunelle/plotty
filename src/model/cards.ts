/* Cards (scenes): defaults, chapter scoping, story order and moving. */
import type { Card, Chapter, StoryState, ChapterScope, DropSpec } from "./types.ts";
import { uid } from "./id.ts";
import { stickersOf } from "./stickers.ts";

export const GENERIC_PLACEHOLDER = "What change turns the plot?";

export function freshDefaultChapters(): Chapter[] {
  return [{ id: uid(), title: "Chapter 1" }];
}

export function freshDefaultCards(chapterId: string): Card[] {
  const mk = (title: string, act: number, placeholder: string): Card => ({
    id: uid(),
    act,
    gapIndex: null,
    chapterId,
    title,
    text: "",
    notes: "",
    tags: [],
    placeholder,
    customColor: null,
    major: false,
  });
  const list = [
    mk("Beginning", 1, "What is the status quo before the story begins?"),
    mk("Inciting Incident", 1, "What event disrupts the status quo and sets the story in motion?"),
    mk("Rising Action", 2, "What complications escalate the conflict?"),
    mk("Climax", 2, "What is the peak confrontation or decision?"),
    mk("Falling Action", 2, "What are the immediate consequences of the climax?"),
    mk("Resolution", 3, "How does the story settle?"),
    mk("Loose Ends", 3, "What threads resolve or remain deliberately open?"),
  ];
  list.forEach((c) => {
    c.act = 1;
  });
  return list;
}

export const STARTER_SCENES: Record<string, { act: number; placeholder: string }> = {
  Beginning: { act: 1, placeholder: "What is the status quo before the story begins?" },
  "Inciting Incident": {
    act: 1,
    placeholder: "What event disrupts the status quo and sets the story in motion?",
  },
  "Rising Action": { act: 1, placeholder: "What complications escalate the conflict?" },
  Climax: { act: 1, placeholder: "What is the peak confrontation or decision?" },
  "Falling Action": { act: 1, placeholder: "What are the immediate consequences of the climax?" },
  Resolution: { act: 1, placeholder: "How does the story settle?" },
  "Loose Ends": { act: 1, placeholder: "What threads resolve or remain deliberately open?" },
};

export function starterCardIds(cards: Card[] | null | undefined): string[] {
  return (cards || [])
    .filter((c) => {
      const d = STARTER_SCENES[c.title];
      return (
        d &&
        c.act === d.act &&
        (c.gapIndex === null || c.gapIndex === undefined) &&
        c.placeholder === d.placeholder &&
        !c.text &&
        !c.notes &&
        !c.draft &&
        !(c.tags && c.tags.length) &&
        !c.customColor &&
        !c.major &&
        !(c.critique && c.critique.length) &&
        !c.words &&
        !c.wordTarget &&
        !stickersOf(c).length
      );
    })
    .map((c) => c.id);
}

export const scopeIds = (f: ChapterScope): string[] | null =>
  f === "all" || f == null ? null : Array.isArray(f) ? f : [f];

export const inScope = (f: ChapterScope, id: string | null): boolean =>
  f === "all" || f == null || (Array.isArray(f) ? id !== null && f.includes(id) : f === id);

export const scopeFirst = (f: ChapterScope): string | null =>
  f === "all" || f == null ? null : Array.isArray(f) ? f[0] || null : f;

export const scopeSingle = (f: ChapterScope): string | null =>
  f === "all" || f == null ? null : Array.isArray(f) ? (f.length === 1 ? f[0] : null) : f;

export const scopeOf = (ids: string[]): string | string[] =>
  ids.length === 0 ? "all" : ids.length === 1 ? ids[0] : ids;

export const scopeWithout = (f: ChapterScope, id: string): string | string[] => {
  const ids = scopeIds(f);
  return ids ? scopeOf(ids.filter((x) => x !== id)) : "all";
};

export function filterByChapter(cards: Card[], chapterId: ChapterScope): Card[] {
  return chapterId === "all" ? cards : cards.filter((c) => inScope(chapterId, c.chapterId));
}

export function getPlacedInOrder(cards: Card[], chapters?: Chapter[] | null): Card[] {
  if (chapters && chapters.length)
    return chapters.flatMap((ch) => cards.filter((c) => c.chapterId === ch.id && c.act));
  return cards.filter((c) => c.act);
}

export function chronoOrderMap(cards: Card[], chapters?: Chapter[] | null): Record<string, number> {
  const placed = getPlacedInOrder(cards, chapters);
  const seen = new Set(placed.map((c) => c.id));
  const m: Record<string, number> = {};
  [...placed, ...cards.filter((c) => !seen.has(c.id))].forEach((c, i) => {
    m[c.id] = i;
  });
  return m;
}

export function numberThreadSteps<T extends { cardId: string }>(
  steps: T[],
  order: Record<string, number>,
): (T & { step: number })[] {
  return [...steps]
    .sort((a, b) => (order[a.cardId] ?? 1e9) - (order[b.cardId] ?? 1e9))
    .map((s, i) => ({ ...s, step: i + 1 }));
}

export function nudgeWithActAdoption(arr: Card[], idx: number, dir: number): Card[] {
  const j = idx + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[idx], next[j]] = [next[j], next[idx]];
  const moved = next[j];
  if (moved.act === null || moved.act === undefined) {
    const before = next[j - 1];
    const after = next[j + 1];
    const inherited = before ? before.act : after ? after.act : null;
    if (inherited !== null && inherited !== undefined) next[j] = { ...moved, act: inherited };
  }
  return next;
}

export function relocateCard(cards: Card[], cardId: string, spec: DropSpec): Card[] {
  const from = cards.findIndex((c) => c.id === cardId);
  if (from < 0 || spec.beforeId === cardId || spec.afterId === cardId) return cards;
  const arr = [...cards];
  const [card] = arr.splice(from, 1);
  const moved: Card = {
    ...card,
    act: spec.act,
    chapterId: spec.chapterId !== undefined ? spec.chapterId : card.chapterId,
  };
  if (spec.act !== null && spec.act !== undefined) moved.trackAngle = null;
  let at = arr.length;
  if (spec.beforeId) {
    const k = arr.findIndex((c) => c.id === spec.beforeId);
    if (k >= 0) at = k;
  } else if (spec.afterId) {
    const k = arr.findIndex((c) => c.id === spec.afterId);
    if (k >= 0) at = k + 1;
  }
  arr.splice(at, 0, moved);
  return arr;
}

export function bookDrop(
  s: StoryState,
  dragId: string,
  targetId: string,
  pos: "before" | "after",
  unplace?: boolean,
): StoryState {
  const target = s.cards.find((c) => c.id === targetId),
    dragged = s.cards.find((c) => c.id === dragId);
  if (!target || !dragged || targetId === dragId) return s;
  const spec: DropSpec = {
    act: unplace ? null : (target.act ?? null),
    chapterId: target.chapterId,
  };
  if (pos === "before") spec.beforeId = targetId;
  else spec.afterId = targetId;
  return { ...s, cards: relocateCard(s.cards, dragId, spec) };
}

export function moveByOne(s: StoryState, ids: string[], dir: number): StoryState {
  let cur = s;
  const sel = new Set(ids);
  const order = () => getPlacedInOrder(cur.cards, cur.chapters);
  const seq = order().filter((c) => sel.has(c.id));
  (dir > 0 ? [...seq].reverse() : seq).forEach((c) => {
    const o = order(),
      i = o.findIndex((x) => x.id === c.id),
      nb = o[i + dir];
    if (!nb || sel.has(nb.id)) return;
    cur = bookDrop(cur, c.id, nb.id, dir > 0 ? "after" : "before");
  });
  return cur;
}

export function autoDistributeGaps(cards: Card[]): Record<string, number> {
  const n = cards.length;
  const gapIndexById: Record<string, number> = {};
  if (n === 0) return gapIndexById;
  const base = Math.floor(n / 8),
    extra = n % 8;
  let idx = 0;
  for (let g = 0; g < 8; g++) {
    const count = base + (g < extra ? 1 : 0);
    for (let k = 0; k < count; k++) {
      gapIndexById[cards[idx].id] = g;
      idx++;
    }
  }
  return gapIndexById;
}
