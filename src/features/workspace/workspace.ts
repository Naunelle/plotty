/* What the parts of the page share besides the story: the scene in focus, the selection, filters and open windows. */
import { createContext, useContext } from "react";
import { useChosenTag } from "./useChosenTag.ts";
import { useColours } from "./useColours.ts";
import { useFilters } from "./useFilters.ts";
import { useFind } from "./useFind.ts";
import { useIdeaSelection } from "./useIdeaSelection.ts";
import { useJotter } from "./useJotter.ts";
import { useLayers } from "./useLayers.ts";
import { useFocus } from "./useFocus.ts";
import { useNotes } from "./useNotes.ts";
import { useScenesLayout } from "./useScenesLayout.ts";
import { useSceneWindow } from "./useSceneWindow.ts";
import { useSelection } from "./useSelection.ts";
import { useTextPanel } from "./useTextPanel.ts";
import { useStamps } from "./useStamps.ts";
import { useWordCount } from "./useWordCount.ts";

/** Lives as long as the page, so that a view finds everything as it was left. */
export function useWorkspaceState() {
  const focus = useFocus();
  return {
    focus,
    selection: useSelection(),
    ideas: useIdeaSelection(),
    filters: useFilters(),
    chosenTag: useChosenTag(),
    colours: useColours(),
    stamps: useStamps(),
    notes: useNotes(),
    find: useFind(),
    textPanel: useTextPanel(),
    sceneWindow: useSceneWindow(focus),
    jotter: useJotter(),
    layers: useLayers(),
    scenesLayout: useScenesLayout(),
    wordCount: useWordCount(),
  };
}

type Workspace = ReturnType<typeof useWorkspaceState>;

export const WorkspaceContext = createContext<Workspace | null>(null);

export function useWorkspace(): Workspace {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("useWorkspace needs a WorkspaceContext above it");
  return workspace;
}
