/* Choosing scenes by clicking them. */

export interface Selection {
  ids: string[];
  /** Where a range starts. */
  anchor: string | null;
}

export interface ClickKeys {
  shiftKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
}

export const NOTHING_SELECTED: Selection = { ids: [], anchor: null };

/** Click for one, Cmd or Ctrl-click to add or remove one, Shift-click for a range. */
export function clickSelection(
  { ids, anchor }: Selection,
  id: string,
  keys: ClickKeys,
  order: string[],
): Selection {
  if (keys.metaKey || keys.ctrlKey)
    return { ids: ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id], anchor: id };
  if (keys.shiftKey && anchor && order.includes(anchor) && order.includes(id)) {
    const [from, to] = [order.indexOf(anchor), order.indexOf(id)].sort((a, b) => a - b);
    return { ids: order.slice(from, to + 1), anchor };
  }
  return { ids: [id], anchor: id };
}
