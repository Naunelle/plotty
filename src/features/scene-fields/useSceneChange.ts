import type { Scene } from "../../model/scene.ts";
import { useProject } from "../../state/useProject.ts";

/** Changes one scene of the open story. */
export function useSceneChange(id: string) {
  const project = useProject();
  return (change: (scene: Scene) => Scene) =>
    project.update((story) => story.scenes.change([id], change));
}
