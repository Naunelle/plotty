import { Story } from "../../model/story.ts";
import { useStory } from "../../state/useProject.ts";

/** The scenes that an idea can be added to, in story order. Groups without scenes are left out. */
export function useSceneGroups() {
  const story = new Story(useStory());
  const scenes = story.order.sort(story.data.cards, (c) => c.id);
  return [
    { title: "Unplaced scenes", scenes: scenes.filter((c) => !c.act) },
    { title: "Placed scenes", scenes: scenes.filter((c) => c.act) },
  ].filter((group) => group.scenes.length > 0);
}
