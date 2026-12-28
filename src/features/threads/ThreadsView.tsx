import { useState, type ComponentType } from "react";
import { Story } from "../../model/story.ts";
import type { Thread } from "../../model/thread.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { Segments } from "../../ui/Segments.tsx";
import { WholeBookNote } from "../chapters/WholeBookNote.tsx";
import { TagFilterNote } from "../tags/TagFilterNote.tsx";
import { EditableScenes, ReadableScenes } from "../thread-window/ThreadScenes.tsx";
import { ThreadWindow } from "../thread-window/ThreadWindow.tsx";
import type { ViewProps } from "../views/views.ts";
import { useClearable } from "../workspace/useClearable.ts";
import { ClearThreads } from "./ClearThreads.tsx";
import { NewThread } from "./NewThread.tsx";
import { Swimlanes } from "./Swimlanes.tsx";
import { ThreadList } from "./ThreadList.tsx";
import styles from "./Threads.module.css";
import { Web } from "./Web.tsx";

export interface LayoutProps {
  threads: Thread[];
  /** Whether another thread is picked out. */
  isFaded: (thread: Thread) => boolean;
  onOpen: (name: string) => void;
}

interface Layout {
  id: string;
  label: string;
  Threads: ComponentType<LayoutProps>;
  /** The scenes in the window for one thread. */
  Scenes: ComponentType<{ thread: Thread }>;
}

const LAYOUTS: Layout[] = [
  { id: "rows", label: "Swimlanes", Threads: Swimlanes, Scenes: EditableScenes },
  { id: "web", label: "Web", Threads: Web, Scenes: ReadableScenes },
];

/** Every thread in the story, as rows or as lines that meet. */
export function ThreadsView({ scope }: ViewProps) {
  const threads = new Story(useStory()).threads.all();
  const [layoutId, setLayoutId] = useState(LAYOUTS[0].id);
  const [pickedName, pick] = useClearable<string | null>(null);
  const [openName, open] = useState<string | null>(null);
  const [isAdding, setAdding] = useState(false);
  const [isClearing, setClearing] = useState(false);
  const { Threads, Scenes } = LAYOUTS.find((l) => l.id === layoutId) ?? LAYOUTS[0];
  // Undo can take the thread away that was picked out.
  const picked = threads.find((t) => t.data.name === pickedName)?.data.name ?? null;

  return (
    <>
      <TagFilterNote />
      <section aria-label="Threads" className={styles.view}>
        <WholeBookNote scope={scope} />
        <HelpNote>
          A thread runs from a first scene to a latest scene, usually with steps in between.
          Swimlanes shows each thread as its own row; Web shows them converging on cards that share
          more than one thread. Click a thread in the list to pick it out, and double-click it, or
          press ✎, to edit it.
        </HelpNote>
        <div className={styles.library}>
          <header className={styles.head}>
            <h2>Thread Library</h2>
            <Segments label="Layout" options={LAYOUTS} current={layoutId} onChoose={setLayoutId} />
            <Button onClick={() => setAdding(true)}>+ New thread</Button>
            <Button kind="restart" onClick={() => setClearing(true)}>
              Clear Threads…
            </Button>
          </header>
          <div className={styles.panes}>
            <ThreadList
              threads={threads}
              picked={picked}
              onPick={(name) => pick(name === picked ? null : name)}
              onOpen={open}
            />
            <div className={styles.pane}>
              {threads.length === 0 ? (
                <p className={styles.none}>No threads yet — add a thread to a scene first.</p>
              ) : (
                <Threads
                  threads={threads}
                  isFaded={(t) => picked !== null && t.data.name !== picked}
                  onOpen={open}
                />
              )}
            </div>
          </div>
        </div>
      </section>
      <ThreadWindow
        name={openName}
        Scenes={Scenes}
        onSwitch={open}
        onRenamed={(from, to) => {
          open(to);
          if (from === picked) pick(to);
        }}
        onClose={() => open(null)}
      />
      {isAdding && <NewThread onClose={() => setAdding(false)} />}
      {isClearing && <ClearThreads onClear={() => pick(null)} onClose={() => setClearing(false)} />}
    </>
  );
}
