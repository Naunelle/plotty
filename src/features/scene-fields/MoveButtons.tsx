import { Button } from "../../ui/Button.tsx";
import styles from "./SceneFields.module.css";

interface MoveButtonsProps {
  canMove: { earlier: boolean; later: boolean };
  onMove: (direction: 1 | -1) => void;
}

export function MoveButtons({ canMove, onMove }: MoveButtonsProps) {
  return (
    <span className={styles.moves}>
      <Button
        disabled={!canMove.earlier}
        aria-label="Move this scene earlier"
        title="Move this scene earlier"
        onClick={() => onMove(-1)}
      >
        ↑
      </Button>
      <Button
        disabled={!canMove.later}
        aria-label="Move this scene later"
        title="Move this scene later"
        onClick={() => onMove(1)}
      >
        ↓
      </Button>
    </span>
  );
}
