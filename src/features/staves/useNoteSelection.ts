import { useEffect, useState, type KeyboardEvent as KeyPress, type MouseEvent } from "react";
import type { ClickKeys } from "../../model/selection.ts";
import { isSameNote } from "../../model/staves.ts";
import type { ThreadPlace } from "../../model/story/intensities.ts";
import { useProject } from "../../state/useProject.ts";
import type { MenuItem, MenuPlace } from "../../ui/ContextMenu.tsx";
import { isDialogOpen } from "../../ui/isDialogOpen.ts";
import { isTyping } from "../../ui/isTyping.ts";
import { useWorkspace } from "../workspace/workspace.ts";

/** Choosing notes, and what the keys and the menu do with the chosen ones that show. */
export function useNoteSelection(shown: ThreadPlace[]) {
  const project = useProject();
  const { sceneWindow } = useWorkspace();
  const [kept, choose] = useState<ThreadPlace[]>([]);
  const [menu, setMenu] = useState<MenuPlace | null>(null);
  // Undo can take a chosen note away, and so can choosing chapters.
  const chosen = kept.filter((note) => shown.some((s) => isSameNote(s, note)));
  const has = (note: ThreadPlace) => chosen.some((c) => isSameNote(c, note));
  const clear = () => choose([]);

  const remove = () => {
    project.update((s) => s.threads.takeOut(chosen));
    clear();
  };

  /** Without a range, because notes are in two directions. Shift adds, as Cmd and Ctrl do. */
  const click = (note: ThreadPlace, keys: ClickKeys) => {
    const { cardId, thread } = note;
    if (!keys.shiftKey && !keys.metaKey && !keys.ctrlKey) choose([{ cardId, thread }]);
    else if (has(note)) choose(chosen.filter((c) => !isSameNote(c, note)));
    else choose([...chosen, { cardId, thread }]);
  };

  /** Moves every chosen note when this is one of them, or else only this one. */
  const shift = (note: ThreadPlace, direction: 1 | -1) =>
    project.update((s) => s.intensities.shift(has(note) ? chosen : [note], direction));

  const openMenu = (note: ThreadPlace, place: MenuPlace) => {
    if (!has(note)) click(note, { shiftKey: false, metaKey: false, ctrlKey: false });
    setMenu(place);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target) || isDialogOpen() || e.defaultPrevented || !chosen.length) return;
      const act = new Map([
        ["Escape", clear],
        ["Delete", remove],
        ["Backspace", remove],
      ]).get(e.key);
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const items: MenuItem[] = [
    ...(chosen.length === 1
      ? [{ label: "Open", run: () => sceneWindow.open(chosen[0].cardId) }]
      : []),
    {
      label:
        chosen.length > 1
          ? `Remove ${chosen.length} notes from their threads`
          : "Remove from thread",
      run: remove,
      confirm: "Click again to confirm",
    },
  ];

  return {
    has,
    clear,
    openMenu,
    menu: menu && { ...menu, items, onClose: () => setMenu(null) },
    /** Goes on the element that shows a note. */
    propsFor: (note: ThreadPlace) => ({
      "aria-pressed": has(note),
      onClick: (e: ClickKeys) => click(note, e),
      onDoubleClick: () => sceneWindow.open(note.cardId),
      onContextMenu: (e: MouseEvent) => {
        e.preventDefault();
        openMenu(note, { x: e.clientX, y: e.clientY });
      },
      onKeyDown: (e: KeyPress) => {
        const act = new Map([
          ["Enter", () => sceneWindow.open(note.cardId)],
          [" ", () => click(note, e)],
          ["ArrowUp", () => shift(note, 1)],
          ["ArrowDown", () => shift(note, -1)],
        ]).get(e.key);
        if (!act) return;
        e.preventDefault();
        act();
      },
    }),
  };
}

export type NoteSelection = ReturnType<typeof useNoteSelection>;
