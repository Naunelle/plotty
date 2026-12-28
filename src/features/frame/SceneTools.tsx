import { Button } from "../../ui/Button.tsx";
import { ColourButton } from "../scene-fields/SceneHead.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneTools.module.css";

/** The scene in focus, and the windows that work on it. */
export function SceneTools() {
  const { focus, stamps, sceneWindow } = useWorkspace();
  const { scene } = focus;
  return (
    <span className={styles.tools}>
      {sceneWindow.isOpen && (
        <Button title="Slide the Edit scene window fully into view" onClick={sceneWindow.bringBack}>
          Bring back
        </Button>
      )}
      <span className={styles.focus}>
        {scene ? (
          <>
            <ColourButton card={scene} />
            <b title={scene.title}>{scene.title || "Untitled"}</b>
          </>
        ) : (
          <i>click a scene</i>
        )}
      </span>
      <button
        type="button"
        className={`${styles.tool} ${styles.stamps}`}
        aria-pressed={stamps.isOpen}
        title="Show or hide the Stamps window: small marks you can put on scenes"
        onClick={stamps.toggle}
      >
        Stamps
      </button>
      <button
        type="button"
        className={styles.tool}
        aria-pressed={sceneWindow.isOpen}
        title="Show or hide the scene editor for the scene you last clicked"
        onClick={sceneWindow.toggle}
      >
        Edit scene
      </button>
    </span>
  );
}
