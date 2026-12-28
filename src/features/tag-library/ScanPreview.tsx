import { useState } from "react";
import { Story } from "../../model/story.ts";
import { untaggedScenes, type UntaggedScene } from "../../model/tagScan.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { TagChip } from "../tags/TagChip.tsx";
import { SceneName } from "./SceneName.tsx";
import styles from "./TagLibrary.module.css";
import { NameUse } from "./TagScenes.tsx";
import type { TagScan } from "./useTagScan.ts";

const keyOf = ({ tagId, sceneId }: UntaggedScene) => `${tagId} ${sceneId}`;

/** Every scene that names a tag it doesn't have. Tags only the ones that are ticked. */
export function ScanPreview({ found, onClose }: { found: TagScan; onClose: () => void }) {
  const project = useProject();
  const story = useStory();
  /** The ones that were unticked. */
  const [left, setLeft] = useState<string[]>([]);
  const { tags } = new Story(story);
  const tagIds = (story.tagLib ?? []).map((t) => t.id);
  const all = untaggedScenes(found.scan, tagIds, found.sceneIds);
  const chosen = all.filter((scene) => !left.includes(keyOf(scene)));
  return (
    <section className={styles.scan} aria-label="Scan text">
      <header className={styles.row}>
        <h3>Scan text — preview</h3>
        {all.length > 0 && (
          <small>
            {chosen.length} of {all.length} selected
          </small>
        )}
        <Button onClick={onClose}>Close</Button>
      </header>
      {all.length === 0 ? (
        <p className={styles.none}>Every scene that mentions a tag is already tagged.</p>
      ) : (
        <>
          <ul className={styles.scenes} aria-label="Found in the text">
            {all.map((scene) => {
              const key = keyOf(scene);
              const tag = tags.find(scene.tagId);
              return (
                <li key={key}>
                  <label>
                    <input
                      type="checkbox"
                      checked={!left.includes(key)}
                      onChange={(e) =>
                        setLeft(e.target.checked ? left.filter((k) => k !== key) : [...left, key])
                      }
                    />
                    {tag && <TagChip tag={tag} />}
                    <SceneName id={scene.sceneId} places={found.places} />
                    <NameUse {...scene} />
                  </label>
                </li>
              );
            })}
          </ul>
          <div className={styles.row}>
            <Button
              kind="restore"
              disabled={!chosen.length}
              onClick={() => {
                project.update((s) => s.tagLinks.addFound(chosen));
                onClose();
              }}
            >
              Tag selected
            </Button>
            <Button onClick={() => setLeft([])}>All</Button>
            <Button onClick={() => setLeft(all.map(keyOf))}>None</Button>
          </div>
        </>
      )}
    </section>
  );
}
