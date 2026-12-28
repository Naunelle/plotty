import { useProject, useProjectSnapshot } from "../../state/useProject.ts";
import styles from "./Header.module.css";

export function HistoryButtons() {
  const project = useProject();
  const { canUndo, canRedo } = useProjectSnapshot();
  return (
    <>
      <button
        type="button"
        className={styles.history}
        disabled={!canUndo}
        title="Undo (Ctrl+Z)"
        onClick={() => project.undo()}
      >
        ↶ Undo
      </button>
      <button
        type="button"
        className={styles.history}
        disabled={!canRedo}
        title="Redo (Ctrl+Shift+Z)"
        onClick={() => project.redo()}
      >
        ↷ Redo
      </button>
    </>
  );
}
