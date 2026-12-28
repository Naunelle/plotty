import { Scene } from "../../model/scene.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import type { TagData } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useSecondClick } from "../../ui/useSecondClick.ts";

/** Takes the tag off every scene. The scenes stay. */
export function DeleteTag({ tag }: { tag: TagData }) {
  const project = useProject();
  const { cards } = useStory();
  const { isArmed, click } = useSecondClick(() => project.update((s) => s.tags.delete(tag.id)));
  const count = cards.filter((card) => new Scene(card).tags.has(linkTo(tag.id))).length;
  return (
    <Button
      kind={isArmed ? "danger" : "restart"}
      title={isArmed ? "Click again to confirm" : "Delete this tag and remove it from every scene"}
      onClick={click}
    >
      {isArmed ? `Delete tag from ${count} scene${count === 1 ? "" : "s"}?` : "Delete"}
    </Button>
  );
}
