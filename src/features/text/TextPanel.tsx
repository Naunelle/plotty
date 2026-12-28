import { useEffect, useState } from "react";
import { Story } from "../../model/story.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { MOD_NAME } from "../../ui/keys.ts";
import { Dock } from "../docks/Dock.tsx";
import styles from "../docks/Dock.module.css";
import { MoveButton } from "../docks/MoveButton.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import { SceneText } from "./SceneText.tsx";
import { ScenesText } from "./ScenesText.tsx";
import { takesTextPanel } from "./textPanelViews.ts";

/** The text of the scene in focus, or of the selected scenes, beside a view that shows no text. */
export function TextPanel({ view }: { view: string }) {
  const { isOpen } = useWorkspace().textPanel;
  return isOpen && takesTextPanel(view) ? <OpenPanel view={view} /> : null;
}

function OpenPanel({ view }: { view: string }) {
  const { textPanel } = useWorkspace();
  const { width, height, close } = textPanel;
  const [isAlone, setAlone] = useAlone();
  const side = textPanel.sideIn(view);
  const isLocked = textPanel.isLocked(view);
  return (
    <>
      {isAlone && (
        <button
          type="button"
          className={styles.backdrop}
          tabIndex={-1}
          aria-label="Back to the view"
          onClick={() => setAlone(false)}
        />
      )}
      <Dock
        label="Scene text"
        slot="text"
        side={isAlone ? "centre" : side}
        width={width}
        height={height}
        tools={
          <>
            <Button
              aria-pressed={isAlone}
              title={`Show only the text (${MOD_NAME}+Shift+Return). Escape goes back`}
              onClick={() => setAlone(!isAlone)}
            >
              Focus
            </Button>
            <Button
              aria-pressed={isLocked}
              title={
                isLocked
                  ? "This view keeps the panel here, whatever the other views do. Click to unlock"
                  : "Keep the panel here in this view, whatever the other views do"
              }
              onClick={() => textPanel.toggleLock(view)}
            >
              Lock
            </Button>
            <MoveButton side={side} onMove={() => textPanel.move(view)} />
            <Button aria-label="Close the scene text" title="Close" onClick={close}>
              ×
            </Button>
          </>
        }
      >
        <PanelText />
      </Dock>
    </>
  );
}

function PanelText() {
  const state = useStory();
  const { focus, selection } = useWorkspace();
  const selected = state.cards.filter((c) => selection.ids.includes(c.id));
  if (selected.length > 1)
    return <ScenesText cards={new Story(state).order.sort(selected, (c) => c.id)} />;
  const { scene } = focus;
  if (scene) return <SceneText key={scene.id} card={scene} />;
  return <p>Click a scene to write or read its text here.</p>;
}

/** Whether only the text shows, with a key to turn that on and off. */
function useAlone() {
  const [isAlone, setAlone] = useState(false);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const isSwitch = e.key === "Enter" && e.shiftKey && (e.metaKey || e.ctrlKey);
      if (!isSwitch && !(isAlone && e.key === "Escape")) return;
      e.preventDefault();
      e.stopPropagation();
      setAlone(isSwitch && !isAlone);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isAlone]);
  return [isAlone, setAlone] as const;
}
