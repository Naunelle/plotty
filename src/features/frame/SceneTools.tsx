import { Button } from "../../ui/Button.tsx";
import { ColourButton } from "../scene-fields/SceneHead.tsx";
import { takesTextPanel } from "../text/textPanelViews.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneTools.module.css";

/** The scene in focus, and the windows that work on it. */
export function SceneTools({ view }: { view: string }) {
  const { focus, stamps, sceneWindow, jotter, layers, textPanel } = useWorkspace();
  const { scene } = focus;
  const open = [
    { id: "sceneWindow", ...sceneWindow },
    { id: "jotter", ...jotter },
  ].filter(({ isOpen }) => isOpen);
  const bringBack = () => {
    for (const each of open) {
      each.bringBack();
      layers.raise(each.id);
    }
  };
  return (
    <span className={styles.tools}>
      {open.length > 0 && (
        <Button
          title="Slide the Jotter and Edit scene windows fully into view and bring them to the front"
          onClick={bringBack}
        >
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
        className={`${styles.tool} ${styles.jotter}`}
        aria-pressed={jotter.isOpen}
        title="Show or hide the Jotter: notes on a scene, a chapter, a part or the whole book"
        onClick={jotter.toggle}
      >
        Jotter
      </button>
      {takesTextPanel(view) && (
        <button
          type="button"
          className={styles.tool}
          aria-pressed={textPanel.isOpen}
          title="Show or hide the text of the scene you last clicked"
          onClick={textPanel.toggle}
        >
          Scene text
        </button>
      )}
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
