import { useState } from "react";
import { INK_LIMIT, Idea } from "../../model/idea.ts";
import type { IdeaData } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import type { MenuPlace } from "../../ui/ContextMenu.tsx";
import { useSecondClick } from "../../ui/useSecondClick.ts";
import { SketchPad } from "./SketchPad.tsx";
import styles from "./SketchPanel.module.css";
import { SketchTools } from "./SketchTools.tsx";
import { TypeDots } from "./TypeDots.tsx";
import { useInkBox, type InkBox } from "./useInkBox.ts";
import type { usePanelWidth } from "./usePanelWidth.ts";

interface SketchPanelProps {
  panel: ReturnType<typeof usePanelWidth>;
  /** The idea that was chosen last, if it is on the board. */
  idea: IdeaData | undefined;
  onMenu: (place: MenuPlace) => void;
}

/** Slides over the board from the right, for the words and the sketch of one idea. */
export function SketchPanel({ panel, idea, onMenu }: SketchPanelProps) {
  const box = useInkBox();
  return (
    <>
      <button
        type="button"
        className={styles.tab}
        style={{ right: panel.width }}
        aria-expanded={panel.width > 0}
        title="Drag to pull the Sketch panel across, or click to open and close it"
        {...panel.tab}
      >
        SKETCH
      </button>
      {panel.width > 0 && (
        <aside className={styles.panel} style={{ width: panel.width }} aria-label="Sketch panel">
          <div className={styles.content}>
            {idea ? (
              <IdeaEditor key={idea.id} idea={idea} box={box} onMenu={onMenu} />
            ) : (
              <p className={styles.none}>Tap a card to write or sketch on it.</p>
            )}
          </div>
        </aside>
      )}
    </>
  );
}

interface IdeaEditorProps {
  idea: IdeaData;
  box: InkBox;
  onMenu: (place: MenuPlace) => void;
}

const NEARLY = 0.8;

function IdeaEditor({ idea, box, onMenu }: IdeaEditorProps) {
  const project = useProject();
  const [isFull, setFull] = useState(false);
  const { ink } = idea;
  const change = (next: (idea: Idea) => Idea) =>
    project.update((s) => s.ideas.change([idea.id], next));
  /** Makes room, so the sketch isn't full any more. */
  const reduce = (next: (idea: Idea) => Idea) => {
    change(next);
    setFull(false);
  };
  const remove = useSecondClick(() => project.update((s) => s.ideas.delete([idea.id])));
  const isNearlyFull = ink.length > INK_LIMIT * NEARLY;
  return (
    <>
      <header className={styles.head}>
        <TypeDots
          label="Type of this idea"
          current={idea.type}
          onChoose={(type) => change((i) => i.with({ type }))}
        />
        <span className={styles.actions}>
          <Button
            aria-haspopup="true"
            title="Make a scene of this idea, add it to one, or set it aside"
            onClick={(e) => {
              const { left, bottom } = e.currentTarget.getBoundingClientRect();
              onMenu({ x: left, y: bottom });
            }}
          >
            Use ▾
          </Button>
          <Button
            title="Set this idea aside"
            onClick={() => project.update((s) => s.ideas.move([idea.id], "parked"))}
          >
            Park
          </Button>
          <Button kind="restart" onClick={remove.click}>
            {remove.isArmed ? "Sure?" : "Delete"}
          </Button>
        </span>
      </header>
      <textarea
        rows={3}
        value={idea.text}
        aria-label="Words of this idea"
        placeholder="Words (Pencil handwriting turns into text here)"
        onChange={(e) => change((i) => i.with({ text: e.target.value }))}
      />
      <SketchTools
        box={box}
        onTakeBack={() => reduce((i) => i.sketch.takeBack())}
        onClear={() => reduce((i) => i.sketch.clear())}
      />
      <SketchPad
        ink={ink}
        pen={{ k: box.tool.k, w: box.tool.w, c: box.colour }}
        fingerDraws={box.fingerDraws}
        onStroke={(stroke) => {
          setFull(!new Idea(idea).sketch.fits(stroke));
          change((i) => i.sketch.draw(stroke));
        }}
      />
      <footer className={styles.room} data-nearly-full={isNearlyFull}>
        <label>
          <input
            type="checkbox"
            checked={box.fingerDraws}
            onChange={(e) => box.setFingerDraws(e.target.checked)}
          />
          Finger draws
        </label>
        {(ink.length / 1024).toFixed(1)} KB of {INK_LIMIT / 1024} KB. Pencil draws, finger scrolls.
        <p role="alert">
          {isFull
            ? "This sketch is full. Undo or clear some of it to keep drawing."
            : isNearlyFull && "Nearly full."}
        </p>
      </footer>
    </>
  );
}
