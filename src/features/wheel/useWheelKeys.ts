import { useEffect, useState } from "react";
import type { Card } from "../../model/types.ts";
import { stepFrom, togglePins } from "../../model/wheel.ts";
import { isDialogOpen } from "../../ui/isDialogOpen.ts";
import { isTyping } from "../../ui/isTyping.ts";
import type { SceneSelection } from "../scenes/useSceneSelection.ts";
import { useWorkspace } from "../workspace/workspace.ts";

/** Controls with keys of their own. */
const HAS_OWN_KEYS = "button, a, summary, dialog";

/** Moves the keyboard focus along too, so that Return opens the scene that was stepped to. */
const focusScene = (id: string) =>
  document
    .querySelector<SVGElement>(`svg [data-scene="${CSS.escape(id)}"]`)
    ?.focus({ preventScroll: true });

/**
 * The wheel's own keys, and whose details show: the scene under the pointer, and
 * those kept open. `useSceneSelection` has the keys that every view shares.
 */
export function useWheelKeys(placed: Card[], scenes: SceneSelection) {
  const { selection, focus } = useWorkspace();
  const [hovered, hover] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string[]>([]);

  const pin = (ids: string[]) => {
    setPinned(ids);
    hover(null);
  };

  const step = (by: 1 | -1) => {
    const order = placed.map((c) => c.id);
    const id = stepFrom(order, selection.ids.at(-1), by);
    if (id === undefined) return;
    selection.select({ ids: [id], anchor: id });
    focus.focusOn(id);
    focusScene(id);
  };

  // Escape clears the selection too. Each of the two draws the view again, which replaces the key
  // listeners, and one replaced during its own phase is skipped. So this one uses the earlier phase.
  useEffect(() => {
    const closeOnEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || isTyping(e.target) || isDialogOpen()) return;
      setPinned([]);
      hover(null);
    };
    window.addEventListener("keydown", closeOnEscape, true);
    return () => window.removeEventListener("keydown", closeOnEscape, true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      if (e.defaultPrevented || isDialogOpen()) return;
      if (e.target instanceof Element && e.target.closest(HAS_OWN_KEYS)) return;
      const chosen = scenes.chosen.map((c) => c.id);
      const act = new Map<string, () => void>([
        ["ArrowRight", () => step(1)],
        ["ArrowLeft", () => step(-1)],
        ...(chosen.length ? [[" ", () => pin(togglePins(pinned, chosen))] as const] : []),
      ]).get(e.key);
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return {
    pinned,
    shows: (id: string) => id === hovered || pinned.includes(id),
    hover,
    unpin: (id: string) => pin(pinned.filter((x) => x !== id)),
    closeAll: () => pin([]),
  };
}
