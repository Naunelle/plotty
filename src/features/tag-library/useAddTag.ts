import { Story } from "../../model/story.ts";
import { useProject } from "../../state/useProject.ts";

/** Adds a tag and gives its id. A name in use gives the tag that has it. */
export function useAddTag() {
  const project = useProject();
  return (name: string, type = ""): string | null => {
    project.update((s) => s.tags.add({ name, type }).story);
    return new Story(project.getSnapshot().story).tags.named(name)?.id ?? null;
  };
}
