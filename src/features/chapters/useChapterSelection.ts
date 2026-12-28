import { useRef } from "react";
import { scopeIds, scopeOf } from "../../model/cards.ts";
import type { ChapterScope } from "../../model/types.ts";
import { chaptersBetween, chaptersToggled } from "./selection.ts";

export interface ScopeState {
  scope: ChapterScope;
  setScope: (scope: ChapterScope) => void;
}

/** Click for one chapter, Shift-click for a range, Cmd or Ctrl-click to add or remove one. */
export function useChapterSelection(ids: string[], { scope, setScope }: ScopeState) {
  const anchor = useRef<string | null>(null);

  const choose = (chosen: string[]) => {
    anchor.current = chosen[0] ?? null;
    setScope(scopeOf(chosen));
  };

  const click = (id: string, keys: { shiftKey: boolean; metaKey: boolean; ctrlKey: boolean }) => {
    const from = anchor.current;
    if (keys.shiftKey && from && ids.includes(from)) {
      setScope(scopeOf(chaptersBetween(ids, from, id)));
    } else if (keys.metaKey || keys.ctrlKey) {
      setScope(scopeOf(chaptersToggled(ids, scopeIds(scope) ?? (from ? [from] : []), id)));
      anchor.current = id;
    } else {
      choose([id]);
    }
  };

  return { choose, click };
}
