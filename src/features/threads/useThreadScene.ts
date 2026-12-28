import { useStory } from "../../state/useProject.ts";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useWorkspace } from "../workspace/workspace.ts";

/** What goes on an element that shows a scene of a thread: a click opens the scene. */
export function useThreadScene() {
  const { cards, chapters } = useStory();
  const { sceneWindow, filters } = useWorkspace();
  const targetFor = useSceneTarget();
  const titles = new Map(chapters.map((c) => [c.id, c.title]));
  const scenes = new Map(cards.map((c) => [c.id, c]));
  return (id: string) => {
    const card = scenes.get(id);
    const target = targetFor(id);
    const open = () => {
      target.onClick();
      sceneWindow.open(id);
    };
    return {
      chapter: titles.get(card?.chapterId ?? "") ?? "",
      open,
      props: { ...target, "data-dimmed": !!card && filters.dims(card), onClick: open },
    };
  };
}
