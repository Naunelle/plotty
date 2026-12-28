import { useLook } from "../../theme/looks.ts";
import { Button } from "../../ui/Button.tsx";
import { useSecondClick } from "../../ui/useSecondClick.ts";
import styles from "./SketchPanel.module.css";
import { INK_TOOLS, type InkBox } from "./useInkBox.ts";

interface SketchToolsProps {
  box: InkBox;
  onTakeBack: () => void;
  onClear: () => void;
}

/** What to draw with, and taking back what was drawn. */
export function SketchTools({ box, onTakeBack, onClear }: SketchToolsProps) {
  const { inks } = useLook();
  const clear = useSecondClick(onClear);
  return (
    <div className={styles.tools}>
      {INK_TOOLS.map((tool) => (
        <Button
          key={tool.k}
          kind="bar"
          aria-pressed={tool === box.tool}
          onClick={() => box.setTool(tool)}
        >
          {tool.label}
        </Button>
      ))}
      <fieldset className={styles.inks} aria-label="Ink">
        {inks.map((ink, i) => (
          <button
            key={ink}
            type="button"
            title={`Ink ${i + 1}`}
            aria-label={`Ink ${i + 1}`}
            aria-pressed={i === box.colour}
            style={{ "--own": ink }}
            onClick={() => box.setColour(i)}
          />
        ))}
      </fieldset>
      <Button aria-label="Undo the last stroke" title="Undo the last stroke" onClick={onTakeBack}>
        Undo
      </Button>
      <Button title="Clear the whole sketch" onClick={clear.click}>
        {clear.isArmed ? "Sure?" : "Clear"}
      </Button>
    </div>
  );
}
