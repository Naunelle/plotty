import { useLayoutEffect, type ReactNode } from "react";
import type { ChapterScope } from "../../model/types.ts";
import { ColoursWindow } from "../colours/ColoursWindow.tsx";
import { Jotter } from "../jotter/Jotter.tsx";
import { SceneWindow } from "../scene-window/SceneWindow.tsx";
import { StampsWindow } from "../stamps/StampsWindow.tsx";
import { useWorkspace } from "./workspace.ts";

/** Above the page, and below its menus. */
const LOWEST = 400;

const WINDOWS = [
  { id: "sceneWindow", Window: SceneWindow },
  { id: "jotter", Window: Jotter },
  { id: "stamps", Window: StampsWindow },
  { id: "colours", Window: ColoursWindow },
] as const;

/** The floating windows that are open. They stay open from view to view. */
export function Windows({ scope }: { scope: ChapterScope }) {
  const workspace = useWorkspace();
  return WINDOWS.filter(({ id }) => workspace[id].isOpen).map(({ id, Window }) => (
    <Layer key={id} id={id}>
      <Window scope={scope} />
    </Layer>
  ));
}

/** Puts a window in front of the others when it opens, is clicked or gets the focus. */
function Layer({ id, children }: { id: string; children: ReactNode }) {
  const { raise, of } = useWorkspace().layers;
  // Before the window is drawn, or it would show behind the others for a moment.
  useLayoutEffect(() => raise(id), [id, raise]);
  const events = { onPointerDownCapture: () => raise(id), onFocusCapture: () => raise(id) };
  return (
    <div style={{ position: "relative", zIndex: LOWEST + of(id) }} {...events}>
      {children}
    </div>
  );
}
