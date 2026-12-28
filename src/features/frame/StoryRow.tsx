import { Story } from "../../model/story.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./Header.module.css";
import { SaveStatus } from "./SaveStatus.tsx";

/** The story's title and whether it is saved. */
export function StoryRow() {
  const project = useProject();
  const story = useStory();
  const starters = new Story(story).starters.ids().length;
  return (
    <div className={styles.story}>
      <input
        className={styles.title}
        aria-label="Plot title"
        title="Plot title — also used as the exported file name"
        placeholder="Untitled plot"
        value={story.title ?? ""}
        onChange={(e) => project.setTitle(e.target.value)}
      />
      <SaveStatus />
      {starters > 0 && (
        <Button
          title="Remove the default starter scenes you haven't touched. Undo brings them back."
          onClick={() => project.update((s) => s.starters.remove())}
        >
          Clear starter scenes ({starters})
        </Button>
      )}
    </div>
  );
}
