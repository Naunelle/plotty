import type { ChapterScope } from "../../model/types.ts";
import { ColoursWindow } from "../colours/ColoursWindow.tsx";
import { SceneWindow } from "../scene-window/SceneWindow.tsx";
import { StampsWindow } from "../stamps/StampsWindow.tsx";
import { useWorkspace } from "./workspace.ts";

/** The floating windows that are open. They stay open from view to view. */
export function Windows({ scope }: { scope: ChapterScope }) {
  const { sceneWindow, stamps, colours } = useWorkspace();
  return (
    <>
      {sceneWindow.isOpen && <SceneWindow />}
      {stamps.isOpen && <StampsWindow />}
      {colours.isOpen && <ColoursWindow scope={scope} />}
    </>
  );
}
