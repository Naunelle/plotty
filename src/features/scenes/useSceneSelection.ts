import { useEffect, useState } from "react";
import { NOTHING_SELECTED, clickSelection, type ClickKeys } from "../../model/selection.ts";
import type { Card } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import type { MenuItem, MenuPlace } from "../../ui/ContextMenu.tsx";
import { isTyping } from "../../ui/isTyping.ts";
import { onLongPress } from "../../ui/onLongPress.ts";
import { useWorkspace } from "../workspace/workspace.ts";

/** What does something else on Enter. A scene that is already selected doesn't. */
const ANSWERS_ENTER = 'button:not([data-selects][aria-pressed="true"]), a, summary';

/** Choosing scenes, and what the keys and the menu do with the chosen ones. */
export function useSceneSelection(ordered: Card[]) {
  const project = useProject();
  const { sceneWindow } = useWorkspace();
  const [selection, setSelection] = useState(NOTHING_SELECTED);
  const [menu, setMenu] = useState<MenuPlace | null>(null);
  const order = ordered.map((c) => c.id);
  // Undo can take a chosen scene away.
  const ids = selection.ids.filter((id) => order.includes(id));

  const clear = () => setSelection(NOTHING_SELECTED);
  const remove = () => {
    project.update((s) => s.scenes.delete(ids));
    clear();
  };
  const unplace = () =>
    project.update((s) => s.scenes.change(ids, (scene) => scene.with({ act: null })));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.defaultPrevented || !ids.length) return;
      const hasMod = e.metaKey || e.ctrlKey;
      const isOnButton = e.target instanceof Element && e.target.closest(ANSWERS_ENTER);
      const act = new Map<string, () => void>([
        ["Escape", clear],
        ["Delete", remove],
        ["Backspace", remove],
        ...(ids.length === 1 && !isOnButton
          ? [["Enter", () => sceneWindow.open(ids[0])] as const]
          : []),
        ...(hasMod || e.altKey ? [] : [["u", unplace] as const]),
        ...(hasMod
          ? ([
              ["ArrowLeft", () => project.update((s) => s.moves.step(ids, -1))],
              ["ArrowRight", () => project.update((s) => s.moves.step(ids, 1))],
            ] as const)
          : []),
      ]).get(e.key.length === 1 ? e.key.toLowerCase() : e.key);
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const openMenu = (id: string, place: MenuPlace) => {
    if (!ids.includes(id)) setSelection({ ids: [id], anchor: id });
    setMenu(place);
  };

  const chosen = ordered.filter((c) => ids.includes(c.id));
  const named = (verb: string) => (ids.length > 1 ? `${verb} ${ids.length} scenes` : verb);
  const items = {
    open: ids.length === 1 ? [{ label: "Open", run: () => sceneWindow.open(ids[0]) }] : [],
    unplace: chosen.some((c) => c.act) ? [{ label: named("Unplace"), run: unplace }] : [],
    remove: [{ label: named("Delete"), run: remove, confirm: "Click again to confirm" }],
  } satisfies Record<string, MenuItem[]>;

  return {
    chosen,
    has: (id: string) => ids.includes(id),
    clear,
    menu: menu && { ...menu, onClose: () => setMenu(null) },
    items,
    /** Goes on the element that shows a scene. */
    propsFor: (id: string) => ({
      "data-selected": ids.includes(id),
      onClick: (e: ClickKeys) => setSelection(clickSelection({ ...selection, ids }, id, e, order)),
      onContextMenu: (e: React.MouseEvent) => {
        e.preventDefault();
        openMenu(id, { x: e.clientX, y: e.clientY });
      },
      onPointerDown: (e: React.PointerEvent) => onLongPress(e, (place) => openMenu(id, place)),
    }),
  };
}

export type SceneSelection = ReturnType<typeof useSceneSelection>;
