import type { ChapterScope } from "../../model/types.ts";
import { ColoursWindow } from "../colours/ColoursWindow.tsx";
import { Jotter } from "../jotter/Jotter.tsx";
import { SceneWindow } from "../scene-window/SceneWindow.tsx";
import { StampsWindow } from "../stamps/StampsWindow.tsx";
import { Layer } from "./Layer.tsx";
import { useWorkspace } from "./workspace.ts";

const WINDOWS = [
  { id: "sceneWindow", Window: SceneWindow },
  { id: "jotter", Window: Jotter },
  { id: "stamps", Window: StampsWindow },
  { id: "colours", Window: ColoursWindow },
] as const;

/** The floating windows that are open. They stay open from view to view. */
export function Windows({ scope, view }: { scope: ChapterScope; view: string }) {
  const workspace = useWorkspace();
  return WINDOWS.filter(({ id }) => workspace[id].isOpen).map(({ id, Window }) => (
    <Layer key={id} id={id}>
      <Window scope={scope} view={view} />
    </Layer>
  ));
}
