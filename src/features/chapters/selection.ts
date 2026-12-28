/* Choosing chapters by clicking their tabs. */

/** Every chapter from one to another, in either direction. */
export function chaptersBetween(ids: string[], from: string, to: string): string[] {
  const [a, b] = [ids.indexOf(from), ids.indexOf(to)].sort((x, y) => x - y);
  return ids.slice(a, b + 1);
}

/** Adds a chapter to the chosen ones, or takes it out. The result is in story order. */
export function chaptersToggled(ids: string[], chosen: string[], id: string): string[] {
  return ids.filter((x) => (x === id ? !chosen.includes(id) : chosen.includes(x)));
}

export const isSameSet = (a: string[], b: string[]): boolean =>
  a.length === b.length && a.every((x) => b.includes(x));
