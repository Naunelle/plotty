import { Scene } from "../../model/scene.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import type { DecideProps } from "./Reference.tsx";
import styles from "./TagLibrary.module.css";

/** For a reference that always means the same tag. */
export function AssignReference({ sceneIds, candidates }: DecideProps) {
  const project = useProject();
  const { cards } = useStory();
  const [tag, ...others] = candidates;
  if (!candidates.length || others.length)
    return (
      <p className={styles.about}>
        Assign needs exactly one tag under “could mean”. Add or remove candidates.
      </p>
    );
  const left = cards.filter(
    (card) => sceneIds.includes(card.id) && !new Scene(card).tags.has(linkTo(tag.id)),
  );
  if (!left.length)
    return <p className={styles.about}>Every scene with this reference already has the tag.</p>;
  const tagThem = () =>
    project.update((s) => left.reduce((story, { id }) => story.tagLinks.add(id, tag.id), s));
  return (
    <Button onClick={tagThem}>
      Tag {left.length} scene{left.length === 1 ? "" : "s"} as {tag.name}
    </Button>
  );
}
