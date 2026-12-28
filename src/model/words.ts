import type { Card, WordStats } from "./types.ts";

export function parseWords(v: unknown): number | null {
  const n = parseInt(String(v).replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
}

export function fmtWords(n: number): string {
  return Math.round(n).toLocaleString("en-GB");
}

export function wordStats(cards: Card[], goal: number | null): WordStats {
  const target = goal || 0;
  const isWritten = (c: Card) => (c.words || 0) > 0;
  const manual = (c: Card) => (c.wordTarget || 0) > 0;
  const total = cards.reduce((n, c) => n + (c.words || 0), 0);
  const unwritten = cards.filter((c) => !isWritten(c));
  const auto = unwritten.filter((c) => !manual(c));
  const manualSum = unwritten.filter(manual).reduce((n, c) => n + (c.wordTarget as number), 0);
  const remaining = target > 0 ? Math.max(0, target - total) : 0;
  const autoEach = target > 0 && auto.length ? Math.max(0, remaining - manualSum) / auto.length : 0;
  const targetOf = (c: Card): number | null =>
    manual(c)
      ? (c.wordTarget as number)
      : !isWritten(c) && target > 0
        ? Math.round(autoEach)
        : null;
  return {
    total,
    goal,
    remaining,
    unwrittenCount: unwritten.length,
    autoCount: auto.length,
    autoEach,
    writtenCount: cards.length - unwritten.length,
    targetOf,
  };
}
