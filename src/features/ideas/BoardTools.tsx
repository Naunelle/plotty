import { Button } from "../../ui/Button.tsx";
import { Segments } from "../../ui/Segments.tsx";
import styles from "./Ideas.module.css";

const LAYOUTS = [
  { id: "free", label: "Free" },
  { id: "grid", label: "Grid" },
] as const;

export type LayoutId = (typeof LAYOUTS)[number]["id"];

const COLUMNS = { least: 2, most: 8 };

interface BoardToolsProps {
  layout: LayoutId;
  onLayout: (id: LayoutId) => void;
  cols: number;
  onCols: (cols: number) => void;
  snaps: boolean;
  onSnaps: (snaps: boolean) => void;
  onTidy: () => void;
  onShuffle: () => void;
  onPair: () => void;
  /** How many ideas are selected on the board. */
  selected: number;
  onMerge: () => void;
  /** Not given while a burst is on. */
  onBurst?: () => void;
}

/** Arranging the board, and playing with the ideas on it. */
export function BoardTools(props: BoardToolsProps) {
  const { layout, onLayout, cols, onCols, snaps, onSnaps, selected, onMerge, onBurst } = props;
  return (
    <div className={styles.tools}>
      <Segments label="Layout" options={LAYOUTS} current={layout} onChoose={onLayout} />
      <Button
        kind="bar"
        title="Snap every card to its nearest gridline, keeping your loose arrangement. Undo brings the old positions back"
        onClick={props.onTidy}
      >
        Tidy up
      </Button>
      <label>
        Columns
        <input
          type="range"
          min={COLUMNS.least}
          max={COLUMNS.most}
          value={cols}
          onChange={(e) => onCols(Number(e.target.value))}
        />
        {cols}
      </label>
      <label>
        <input type="checkbox" checked={snaps} onChange={(e) => onSnaps(e.target.checked)} />
        Snap while dragging
      </label>
      <Button kind="bar" title="Scatter the cards to random places" onClick={props.onShuffle}>
        Shuffle
      </Button>
      <Button
        kind="bar"
        title="Pick two random ideas and ask what connects them"
        onClick={props.onPair}
      >
        Pair
      </Button>
      {selected > 1 && (
        <Button
          kind="bar"
          title="Combine the selected cards into one. The originals go to Used"
          onClick={onMerge}
        >
          Merge {selected} cards
        </Button>
      )}
      {onBurst && (
        <Button
          kind="bar"
          title="Five minutes of non-stop idea capture, with a bar showing the time elapsed"
          onClick={onBurst}
        >
          5-min burst
        </Button>
      )}
    </div>
  );
}
