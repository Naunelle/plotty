/* Whether a panel that every view shares is beside the view or below it. */

export type DockSide = "right" | "bottom";

/** One side for every view, except for the views that keep their own. */
export interface DockSides {
  shared: DockSide;
  locked: Record<string, DockSide>;
}

export const otherSide = (side: DockSide): DockSide => (side === "right" ? "bottom" : "right");

export const sideFor = ({ shared, locked }: DockSides, view: string): DockSide =>
  locked[view] ?? shared;

/** Moves the panel in this view, and with it every view that isn't locked. A locked view moves alone. */
export function moveDock(sides: DockSides, view: string): DockSides {
  const side = otherSide(sideFor(sides, view));
  return view in sides.locked
    ? { ...sides, locked: { ...sides.locked, [view]: side } }
    : { ...sides, shared: side };
}

export function toggleLock({ shared, locked }: DockSides, view: string): DockSides {
  const { [view]: own, ...others } = locked;
  return { shared, locked: own ? others : { ...locked, [view]: shared } };
}
