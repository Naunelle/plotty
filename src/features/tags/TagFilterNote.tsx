import { Scene } from "../../model/scene.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Tags.module.css";

/** Goes above a view that has no tag filter of its own, so that nobody wonders why scenes are dimmed. */
export function TagFilterNote() {
  const { cards } = useStory();
  const { filters } = useWorkspace();
  const { tag } = filters;
  if (!tag) return null;
  const tagged = cards.filter((card) => new Scene(card).tags.has(linkTo(tag.id)));
  return (
    <p className={styles.note}>
      <span>
        Tag filter: scenes tagged <b>{tag.name}</b> ({tagged.length} of {cards.length}); others
        dimmed
      </span>
      <Button onClick={() => filters.toggleTag(tag.id)}>Clear filter</Button>
    </p>
  );
}
