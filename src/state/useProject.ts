import { createContext, useContext, useSyncExternalStore } from "react";
import type { StoryState } from "../model/types.ts";
import type { Project, ProjectSnapshot } from "./project.ts";

export const ProjectContext = createContext<Project | null>(null);

export function useProject(): Project {
  const project = useContext(ProjectContext);
  if (!project) throw new Error("useProject needs a ProjectContext above it");
  return project;
}

export function useProjectSnapshot(): ProjectSnapshot {
  const project = useProject();
  return useSyncExternalStore(project.subscribe, project.getSnapshot);
}

export function useStory(): StoryState {
  return useProjectSnapshot().story;
}
