import { useState, type KeyboardEvent } from "react";
import { BOTTOM_HEIGHT, bottomHeightSetting } from "../../storage/settings.ts";
import { Button } from "../../ui/Button.tsx";
import { ResizeEdge } from "../../ui/ResizeEdge.tsx";
import { Segments } from "../../ui/Segments.tsx";
import { useSize } from "../../ui/useSize.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Find.module.css";
import { FindTag } from "./FindTag.tsx";
import { FindText } from "./FindText.tsx";

const MODES = [
  { id: "text", label: "Text", Body: FindText },
  { id: "tag", label: "By tag", Body: FindTag },
];

/** Find & replace, beside the view or below it. Moving it keeps what was typed. */
export function FindDock() {
  const { find } = useWorkspace();
  return find.isOpen ? <FindPanel /> : null;
}

function FindPanel() {
  const { side, move, close } = useWorkspace().find;
  const height = useSize(bottomHeightSetting);
  const [mode, setMode] = useState(MODES[0]);
  const atBottom = side === "bottom";
  const keys = {
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    },
  };
  return (
    <aside
      className={styles.dock}
      data-side={side}
      style={atBottom ? { height: height.size } : {}}
      aria-label="Find & replace"
      {...keys}
    >
      {atBottom && (
        <ResizeEdge label="Height of the panel" grows="up" {...BOTTOM_HEIGHT} {...height} />
      )}
      <div className={styles.panel}>
        <div className={styles.row}>
          <h2>Find & replace</h2>
          <Segments
            label="What to replace"
            options={MODES}
            current={mode.id}
            onChoose={(id) => setMode(MODES.find((m) => m.id === id) ?? MODES[0])}
          />
          <Button
            aria-label={atBottom ? "Move to the right" : "Move to the bottom"}
            title={
              atBottom
                ? "Move this panel to the right-hand side"
                : "Move this panel to the bottom of the screen"
            }
            onClick={move}
          >
            {atBottom ? "⇥" : "⤓"}
          </Button>
          <Button aria-label="Close Find & replace" title="Close (Esc)" onClick={close}>
            ×
          </Button>
        </div>
        <mode.Body key={mode.id} />
      </div>
    </aside>
  );
}
