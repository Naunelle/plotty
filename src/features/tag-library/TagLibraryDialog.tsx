import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import { TagLibrary } from "./TagLibrary.tsx";
import styles from "./TagLibrary.module.css";

interface TagLibraryDialogProps {
  startsScanning: boolean;
  onClose: () => void;
}

/** The library over another view. Opening a scene goes back to that view, where the scene can be edited. */
export function TagLibraryDialog({ startsScanning, onClose }: TagLibraryDialogProps) {
  const { sceneWindow } = useWorkspace();
  return (
    <Dialog
      title="Tags library"
      onClose={onClose}
      actions={
        <Button title="Close the tags library (Esc)" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className={styles.over} data-widest-dialog>
        <TagLibrary
          startsScanning={startsScanning}
          onOpenScene={(id) => {
            onClose();
            sceneWindow.open(id);
          }}
        />
      </div>
    </Dialog>
  );
}
