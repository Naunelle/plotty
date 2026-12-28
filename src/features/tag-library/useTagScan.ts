import { useMemo } from "react";
import { Story } from "../../model/story.ts";
import { useStory } from "../../state/useProject.ts";

/** Everything that the text of the scenes says about tags. */
export function useTagScan() {
  const { cards, chapters, tagLib, tagRefs } = useStory();
  // Other changes to the story don't change what is found, and reading a whole book takes a while.
  return useMemo(() => {
    const parts = { cards, chapters, tagLib, tagRefs, characters: [], themes: [], threads: [] };
    const { tagSearch, order } = new Story(parts);
    const places = order.places();
    return {
      scan: tagSearch.inStory(),
      suggestions: tagSearch.suggestions(),
      places,
      /** In story order. */
      sceneIds: [...places.keys()],
    };
  }, [cards, chapters, tagLib, tagRefs]);
}

export type TagScan = ReturnType<typeof useTagScan>;
