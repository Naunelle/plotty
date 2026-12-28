import { inScope } from "../../model/cards.ts";
import { sceneGroups } from "../../model/sceneGroups.ts";
import { clickSelection, type ClickKeys } from "../../model/selection.ts";
import type { ChapterScope } from "../../model/types.ts";
import { useStory } from "../../state/useProject.ts";
import { useSetting } from "../../state/useSetting.ts";
import { textFoldsSetting } from "../../storage/settings.ts";
import { foldsOf } from "../workspace/folds.ts";
import { useWorkspace } from "../workspace/workspace.ts";

/** The scenes in the list, under their chapters, and which of them are open on the page. */
export function useTextRows(scope: ChapterScope) {
  const { cards, chapters } = useStory();
  const { selection } = useWorkspace();
  const folds = foldsOf(useSetting(textFoldsSetting));

  const groups = sceneGroups(cards, chapters)
    .filter((group) => inScope(scope, group.chapterId))
    .map((group) => ({ ...group, scenes: [...group.placed, ...group.unplaced] }));
  const scenes = groups.flatMap((group) => group.scenes);
  const chosen = selection.ids.filter((id) => scenes.some((c) => c.id === id));
  /** The scene that was chosen last. The first one is open until another is chosen. */
  const current = scenes.find((c) => c.id === chosen.at(-1)) ?? scenes.at(0) ?? null;
  const open = chosen.length || !current ? chosen : [current.id];

  /** One scene is always open, so the last one can't be taken away. */
  const clicked = (id: string, keys: ClickKeys) => {
    const shown = groups.flatMap((g) => (folds.has(g.key) ? [] : g.scenes.map((c) => c.id)));
    const from = { ids: open, anchor: selection.anchor ?? current?.id ?? null };
    const next = clickSelection(from, id, keys, shown);
    return next.ids.length ? next : { ids: [id], anchor: id };
  };

  return {
    groups,
    scenes,
    current,
    /** The scenes that are open, in the order of the story. */
    opened: scenes.filter((c) => open.includes(c.id)),
    folds,
    isOpen: (id: string) => open.includes(id),
    openOnly: (id: string) => selection.select({ ids: [id], anchor: id }),
    /** Goes on the element that shows a scene. */
    propsFor: (id: string) => ({
      "data-selected": open.includes(id),
      onClick: (keys: ClickKeys) => selection.select(clicked(id, keys)),
    }),
  };
}

export type TextRows = ReturnType<typeof useTextRows>;
