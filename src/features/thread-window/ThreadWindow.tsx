import type { ComponentType } from "react";
import { THREAD_COLOR_PALETTE } from "../../model/colours.ts";
import { Story } from "../../model/story.ts";
import type { Thread } from "../../model/thread.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { threadPlaceSetting } from "../../storage/settings.ts";
import { Button } from "../../ui/Button.tsx";
import { DeleteButton } from "../../ui/DeleteButton.tsx";
import { useCorner } from "../../ui/useCorner.ts";
import { Palette } from "../colours/Palette.tsx";
import { Layer } from "../workspace/Layer.tsx";
import { useThreadColours } from "../workspace/useThreadColours.ts";
import { ThreadName } from "./ThreadName.tsx";
import styles from "./ThreadWindow.module.css";
import { useReadScenes } from "./useReadScenes.ts";

interface ThreadWindowProps {
  /** The name of the thread. Nothing shows if the story has no such thread. */
  name: string | null;
  /** The scenes of the thread, and what can be done with them here. */
  Scenes: ComponentType<{ thread: Thread }>;
  onSwitch: (name: string) => void;
  onRenamed: (from: string, to: string) => void;
  onClose: () => void;
}

const WIDTH = 480;
const START = () => ({ left: Math.max(8, Math.round((window.innerWidth - WIDTH) / 2)), top: 90 });
const COLOURS = new Map(THREAD_COLOR_PALETTE.map(({ name, hex }) => [hex, name]));

/** Edits one thread. Every view that shows threads opens this window. */
export function ThreadWindow({ name, ...rest }: ThreadWindowProps) {
  const threads = new Story(useStory()).threads.all();
  const thread = threads.find((t) => t.data.name === name);
  if (!thread) return null;
  return (
    <Layer id="thread">
      <OpenWindow thread={thread} names={threads.map((t) => t.data.name)} {...rest} />
    </Layer>
  );
}

interface OpenWindowProps extends Omit<ThreadWindowProps, "name"> {
  thread: Thread;
  names: string[];
}

function OpenWindow({ thread, names, Scenes, onSwitch, onRenamed, onClose }: OpenWindowProps) {
  const project = useProject();
  const place = useCorner(threadPlaceSetting, START);
  const readScenes = useReadScenes();
  const { name, notes, ownColour, isResolved, links } = thread.data;
  const recolour = (hex: string | null) => project.update((s) => s.threads.recolour(name, hex));
  return (
    <section
      ref={place.ref}
      className={styles.window}
      style={{ ...place.style, "--thread": useThreadColours().get(name) }}
      aria-label="Thread"
    >
      <header className={styles.title} title="Drag to move" {...place.title}>
        <h2>☰ Thread</h2>
        <Button title="Close the thread window" aria-label="Close" onClick={onClose}>
          ×
        </Button>
      </header>
      {names.length > 1 && (
        <div className={styles.switch}>
          <span className={styles.dot} />
          <select
            aria-label="Switch to another thread"
            value={name}
            onChange={(e) => onSwitch(e.target.value)}
          >
            {names.map((other) => (
              <option key={other}>{other}</option>
            ))}
          </select>
        </div>
      )}
      <div className={styles.body}>
        <div className={styles.head}>
          <span className={styles.swatch} />
          <ThreadName
            name={name}
            onRename={(to) => {
              project.update((s) => s.threads.rename(name, to));
              onRenamed(name, to);
            }}
          />
          {links.length > 0 && (
            <Button
              title="Show the text of every scene in this thread in the text panel, in story order"
              onClick={() => {
                readScenes({ ids: links.map((l) => l.cardId), anchor: null });
                onClose();
              }}
            >
              Show scene text
            </Button>
          )}
        </div>
        <label className={styles.resolved}>
          <input
            type="checkbox"
            checked={isResolved}
            onChange={(e) => project.update((s) => s.threads.resolve(name, e.target.checked))}
          />
          Resolved <small>(you decide when the story has settled this thread)</small>
        </label>
        <div className={styles.colours}>
          <span>Colour</span>
          <Palette
            rows={[[...COLOURS.keys()]]}
            names={COLOURS}
            current={ownColour}
            onChoose={(hex) => recolour(hex === ownColour ? null : hex)}
          />
          {ownColour && <Button onClick={() => recolour(null)}>Reset to auto</Button>}
        </div>
        <h3>
          Scenes in this thread
          {links.length > 0 && (
            <small>
              {" "}
              (click one to read it in the text panel; Cmd/Ctrl-click or Shift-click to show several
              together)
            </small>
          )}
        </h3>
        <Scenes key={name} thread={thread} />
        <label className={styles.notes}>
          Notes / commentary
          <textarea
            value={notes}
            placeholder="Paste a quote and citation, or write commentary about this thread..."
            onChange={(e) => project.update((s) => s.threads.write(name, e.target.value))}
          />
        </label>
        <DeleteButton
          label="Delete this thread"
          onDelete={() => {
            project.update((s) => s.threads.delete(name));
            onClose();
          }}
        />
      </div>
    </section>
  );
}
