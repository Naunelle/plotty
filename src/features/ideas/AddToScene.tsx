import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./Ideas.module.css";
import { useSceneGroups } from "./useSceneGroups.ts";

interface AddToSceneProps {
  onChoose: (sceneId: string) => void;
  onClose: () => void;
}

/** Chooses the scene that an idea is added to, for when it isn't dragged there. */
export function AddToScene({ onChoose, onClose }: AddToSceneProps) {
  const groups = useSceneGroups();
  return (
    <Dialog
      title="Add this idea to a scene"
      onClose={onClose}
      actions={<Button onClick={onClose}>Cancel</Button>}
    >
      <p>Its words go at the end of the scene’s summary.</p>
      <div className={styles.choices}>
        {groups.map(({ title, scenes }) => (
          <section key={title}>
            <h3>{title}</h3>
            {scenes.map((scene) => (
              <Button key={scene.id} onClick={() => onChoose(scene.id)}>
                {scene.title || "Untitled"}
              </Button>
            ))}
          </section>
        ))}
      </div>
    </Dialog>
  );
}
