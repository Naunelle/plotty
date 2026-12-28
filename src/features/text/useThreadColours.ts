import { useMemo } from "react";
import { Story } from "../../model/story.ts";
import { useStory } from "../../state/useProject.ts";
import { useLook } from "../../theme/looks.ts";

/** The colours of threads, as the current look shows them. */
export function useThreadColours(): ReadonlyMap<string, string> {
  const story = useStory();
  const look = useLook();
  const { threads, threadColors } = story;
  // The other parts of the story don't change a thread's colour.
  return useMemo(() => {
    const book = new Story({
      cards: [],
      chapters: [],
      characters: [],
      themes: [],
      threads,
      threadColors,
    });
    return new Map(threads.map((name) => [name, look.shown(book.threads.colourOf(name))]));
  }, [threads, threadColors, look]);
}
