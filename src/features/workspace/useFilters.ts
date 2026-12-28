import { useState } from "react";
import { Scene } from "../../model/scene.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import type { Card } from "../../model/types.ts";
import { useStory } from "../../state/useProject.ts";

/** Filters dim the scenes that don't match. An empty filter matches everything. */
export function useFilters() {
  const { tagLib = [] } = useStory();
  const [tagId, setTagId] = useState("");
  const [stamp, setStamp] = useState("");
  const [timesCleared, setTimesCleared] = useState(0);
  const tag = tagLib.find((t) => t.id === tagId) ?? null;
  return {
    tag,
    stamp,
    toggleTag: (id: string) => setTagId(tag?.id === id ? "" : id),
    setStamp,
    /** Tells the filters that belong to one view when to clear. */
    timesCleared,
    clear: () => {
      setTagId("");
      setStamp("");
      setTimesCleared((times) => times + 1);
    },
    dims: (card: Card): boolean => {
      const scene = new Scene(card);
      return (tag && !scene.tags.has(linkTo(tag.id))) || (!!stamp && !scene.stickers.has(stamp));
    },
  };
}
