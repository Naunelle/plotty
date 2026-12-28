import { useState } from "react";
import { mostUsedName, untaggedScenes } from "../../model/tagScan.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import type { CardTag, TagData } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { AnchorField } from "../tags/AnchorField.tsx";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { SceneName } from "./SceneName.tsx";
import styles from "./TagLibrary.module.css";
import type { TagScan } from "./useTagScan.ts";

interface TagScenesProps {
  tag: TagData;
  found: TagScan;
  onOpenScene: (id: string) => void;
}

/** The scenes that have a tag, and then those that only name it. */
export function TagScenes({ tag, found, onOpenScene }: TagScenesProps) {
  const project = useProject();
  const { cards } = useStory();
  const targetFor = useSceneTarget();
  const { scan, places, sceneIds } = found;
  const links = new Map(cards.map((c) => [c.id, c.tags.find(linkTo(tag.id))]));
  const tagged = sceneIds.flatMap((id) => {
    const link = links.get(id);
    return link ? [{ id, link }] : [];
  });
  const untagged = untaggedScenes(scan, [tag.id], sceneIds);

  const row = (id: string) => (
    <button
      type="button"
      className={styles.open}
      title="Open this scene in Edit scene"
      onClick={() => onOpenScene(id)}
    >
      <SceneName id={id} places={places} />
    </button>
  );
  return (
    <>
      <h4>
        Scenes — {tagged.length} tagged
        {untagged.length > 0 && `, ${untagged.length} found in text but not tagged`}
        {untagged.length > 1 && (
          <Button onClick={() => project.update((s) => s.tagLinks.addFound(untagged))}>
            Tag all {untagged.length}
          </Button>
        )}
      </h4>
      {tagged.length + untagged.length === 0 ? (
        <p className={styles.none}>No scene has this tag yet.</p>
      ) : (
        <ul className={styles.scenes} aria-label="Scenes">
          {tagged.map(({ id, link }) => {
            const name = mostUsedName(scan, id, tag.id);
            return (
              <li key={id} {...targetFor(id)}>
                {row(id)}
                {name && <NameUse {...name} />}
                <Anchor
                  link={link}
                  onSave={(anchor) => project.update((s) => s.tagLinks.anchor(id, link.id, anchor))}
                />
                <button
                  type="button"
                  className={styles.remove}
                  aria-label="Remove this tag from the scene"
                  title="Remove this tag from the scene"
                  onClick={() => project.update((s) => s.tagLinks.remove(id, link.id))}
                >
                  ×
                </button>
              </li>
            );
          })}
          {untagged.map((scene) => (
            <li key={scene.sceneId} data-found {...targetFor(scene.sceneId)}>
              {row(scene.sceneId)}
              <NameUse {...scene} />
              <small>found but not tagged</small>
              <Button onClick={() => project.update((s) => s.tagLinks.addFound([scene]))}>
                Tag scene
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function NameUse({ form, count }: { form: string; count: number }) {
  return (
    <small className={styles.use}>
      {form} ×{count}
    </small>
  );
}

/** The words in the scene's text that the tag stands on. */
function Anchor({ link, onSave }: { link: CardTag; onSave: (anchor: string) => void }) {
  const [isEditing, setEditing] = useState(false);
  const { anchor = "" } = link;
  if (isEditing)
    return <AnchorField anchor={anchor} onSave={onSave} onClose={() => setEditing(false)} />;
  return (
    <Button title="Change the name this tag is anchored to" onClick={() => setEditing(true)}>
      {anchor ? `Anchor: “${anchor}” ✎` : "Add anchor"}
    </Button>
  );
}
