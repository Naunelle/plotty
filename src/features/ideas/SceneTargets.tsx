import { dropProps, NEW_SCENE, scenePlace } from "./drops.ts";
import styles from "./Ideas.module.css";
import { useSceneGroups } from "./useSceneGroups.ts";

/** Places to drop an idea on, to make it a scene or add it to one. */
export function SceneTargets({ over }: { over: string | null }) {
  const groups = useSceneGroups();
  return (
    <section className={styles.targets} aria-label="Turn into scenes">
      <h2>Turn into scenes</h2>
      <p className={styles.drop} {...dropProps(NEW_SCENE, over)}>
        <b>+ New unplaced scene</b>
        <br />
        drop an idea here
      </p>
      <div className={styles.scenes}>
        {groups.map(({ title, scenes }) => (
          <section key={title}>
            <h3>{title}</h3>
            <ul>
              {scenes.map((scene) => (
                <li
                  key={scene.id}
                  className={styles.drop}
                  {...dropProps(scenePlace(scene.id), over)}
                >
                  {scene.title || "Untitled"}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}
