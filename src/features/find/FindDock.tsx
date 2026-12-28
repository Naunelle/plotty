import { useState, type KeyboardEvent } from "react";
import { Button } from "../../ui/Button.tsx";
import { Segments } from "../../ui/Segments.tsx";
import { Dock } from "../docks/Dock.tsx";
import { MoveButton } from "../docks/MoveButton.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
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
  const { side, width, height, move, close } = useWorkspace().find;
  const [mode, setMode] = useState(MODES[0]);
  return (
    <Dock
      label="Find & replace"
      slot="find"
      side={side}
      width={width}
      height={height}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key === "Escape") close();
      }}
      tools={
        <>
          <Segments
            label="What to replace"
            options={MODES}
            current={mode.id}
            onChoose={(id) => setMode(MODES.find((m) => m.id === id) ?? MODES[0])}
          />
          <MoveButton side={side} onMove={move} />
          <Button aria-label="Close Find & replace" title="Close (Esc)" onClick={close}>
            ×
          </Button>
        </>
      }
    >
      <mode.Body key={mode.id} />
    </Dock>
  );
}
