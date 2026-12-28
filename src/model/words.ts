export function parseWords(v: unknown): number | null {
  const n = parseInt(String(v).replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(n) ? n : null;
}

export function fmtWords(n: number): string {
  return Math.round(n).toLocaleString("en-GB");
}
