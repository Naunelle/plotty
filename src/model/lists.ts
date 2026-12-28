/* Changing lists and records without making new ones when nothing changed. */

/** Like map, but gives back the same list when every item stayed the same. */
export function mapKept<T>(list: T[], change: (item: T) => T): T[] {
  const next = list.map(change);
  return next.every((item, i) => item === list[i]) ? list : next;
}

/** Like filter, but gives back the same list when nothing was left out. */
export function filterKept<T>(list: T[], keep: (item: T) => boolean): T[] {
  const next = list.filter(keep);
  return next.length === list.length ? list : next;
}

export type Records<V> = Record<string, V> | undefined;

export function renameKey<V>(record: Records<V>, from: string, to: string): Record<string, V> {
  const { [from]: value, ...rest } = record ?? {};
  return record && from in record ? { ...rest, [to]: value } : rest;
}

export function withoutKey<V>(record: Records<V>, key: string): Record<string, V> {
  const { [key]: _gone, ...rest } = record ?? {};
  return rest;
}
