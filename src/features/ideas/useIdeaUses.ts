import { titleFrom } from "../../model/idea.ts";
import { Story } from "../../model/story.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { NEW_SCENE, PARKED, sceneIn } from "./drops.ts";

/** What can become of an idea on the board. Says what happened. */
export function useIdeaUses(say: (message: string) => void) {
  const project = useProject();
  const story = new Story(useStory());
  const textOf = (id: string) => story.ideas.onBoard([id])[0]?.text ?? "";

  const park = (id: string) => project.update((s) => s.ideas.move([id], "parked"));
  const makeScene = (id: string) => {
    project.update((s) => s.ideas.toScene(id));
    say(`New unplaced scene made: ${titleFrom(textOf(id))}`);
  };
  const addTo = (id: string, sceneId: string) => {
    project.update((s) => s.ideas.addToScene(id, sceneId));
    const scene = story.data.cards.find((c) => c.id === sceneId);
    say(`“${textOf(id)}” added to ${scene?.title || "scene"}`);
  };

  const byPlace = new Map([
    [PARKED, park],
    [NEW_SCENE, makeScene],
  ]);
  return {
    park,
    makeScene,
    addTo,
    /** Does what the place is for that an idea was dropped on. */
    dropOn: (place: string, id: string) => {
      const act = byPlace.get(place);
      if (act) act(id);
      else addTo(id, sceneIn(place));
    },
  };
}
