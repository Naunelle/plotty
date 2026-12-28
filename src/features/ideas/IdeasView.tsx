import { useRef, useState } from "react";
import { uid } from "../../model/id.ts";
import { blankIdea } from "../../model/idea.ts";
import { freeLayout, gridLayout } from "../../model/ideaLayouts.ts";
import { randomPlace, scattered, snapped, tidied, type Point } from "../../model/ideaPlaces.ts";
import { Story } from "../../model/story.ts";
import type { IdeaData } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { ContextMenu, type MenuPlace } from "../../ui/ContextMenu.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { MOD_NAME } from "../../ui/keys.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { AddToScene } from "./AddToScene.tsx";
import { Board } from "./Board.tsx";
import { BoardTools, type LayoutId } from "./BoardTools.tsx";
import { Burst } from "./Burst.tsx";
import { Capture } from "./Capture.tsx";
import styles from "./Ideas.module.css";
import { SceneTargets } from "./SceneTargets.tsx";
import { Parked, Used } from "./SetAside.tsx";
import { SketchPanel } from "./SketchPanel.tsx";
import { useBoardView } from "./useBoardView.ts";
import { useCardDrag, type DraggedCard } from "./useCardDrag.ts";
import { useIdeaUses } from "./useIdeaUses.ts";
import { usePanelWidth } from "./usePanelWidth.ts";

const asDropped = (at: Point) => at;

/** Two different ones, at random. */
function pairOf<T>(items: T[]): [T, T] {
  const first = Math.floor(Math.random() * items.length);
  const others = items.toSpliced(first, 1);
  return [items[first], others[Math.floor(Math.random() * others.length)]];
}

/** A board of quick notes and sketches that can turn into scenes. */
export function IdeasView() {
  const project = useProject();
  const story = new Story(useStory());
  const { ideas: selection } = useWorkspace();
  const field = useRef<HTMLInputElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const view = useBoardView();
  const panel = usePanelWidth(desk);
  const [layoutId, setLayoutId] = useState<LayoutId>("free");
  const [cols, setCols] = useState(4);
  const [snaps, setSnaps] = useState(false);
  const [hasBurst, setBurst] = useState(false);
  const [message, say] = useState("");
  const [menu, setMenu] = useState<{ id: string; place: MenuPlace } | null>(null);
  const [adding, setAdding] = useState<string | null>(null);

  const ideas = story.ideas.all("board");
  const selected = story.ideas.onBoard(selection.ids);
  const layouts = { free: freeLayout(snaps ? snapped : asDropped), grid: gridLayout(cols) };
  const layout = layouts[layoutId];
  const uses = useIdeaUses(say);
  const ids = ideas.map((idea) => idea.id);
  const dropOnBoard = ({ id, at }: DraggedCard) => {
    const board = layout.size(view.size, ideas);
    const order = layout.order(ids, id, at);
    project.update((s) => layout.drop(s, { id, at, board, order }));
  };
  const drag = useCardDrag({
    scroller: view.scroller,
    onDrop: (dragged) => {
      if (dragged.over) uses.dropOn(dragged.over, dragged.id);
      else dropOnBoard(dragged);
    },
  });
  const over = drag.dragged?.over ?? null;

  const placeAll = (place: typeof tidied) => {
    setLayoutId("free");
    project.update((s) => s.ideas.place(place(ideas, layouts.free.size(view.size, ideas))));
  };
  const pair = () => {
    if (ideas.length < 2) {
      say("Add at least two ideas to pair.");
      return;
    }
    const [one, other] = pairOf(ideas);
    say(`${one.text}  +  ${other.text}  —  what connects them?`);
  };
  const merge = () => {
    const id = uid();
    project.update((s) => s.ideas.merge(selection.ids, id));
    selection.choose([id]);
    say(`${selected.length} ideas merged. Undo brings them back.`);
  };
  const openMenu = ({ id }: IdeaData, place: MenuPlace) => {
    selection.choose([id]);
    setMenu({ id, place });
  };
  const bringBack = (id: string) => project.update((s) => s.ideas.move([id], "board"));
  const last = story.ideas.onBoard(selection.ids.slice(-1)).at(0);

  return (
    <>
      <section aria-label="Ideas" className={styles.view}>
        <Capture
          field={field}
          onAdd={({ text, type }) => {
            const place = randomPlace({ ...view.from, ...view.size });
            project.update((s) => s.ideas.add(blankIdea({ text, type, ...place })));
          }}
        />
        <BoardTools
          layout={layoutId}
          onLayout={setLayoutId}
          cols={cols}
          onCols={setCols}
          snaps={snaps}
          onSnaps={setSnaps}
          onTidy={() => placeAll(tidied)}
          onShuffle={() => placeAll(scattered)}
          onPair={pair}
          selected={selected.length}
          onMerge={merge}
          onBurst={
            hasBurst
              ? undefined
              : () => {
                  setBurst(true);
                  field.current?.focus();
                }
          }
        />
        {hasBurst && <Burst onClose={() => setBurst(false)} />}
        <output className={styles.message}>{message}</output>
        <HelpNote>
          Type an idea above and press Enter to make a card; the coloured dots choose its type. Drag
          cards anywhere in Free, or press Grid for neat ordered rows. Tidy up snaps each card to
          its nearest gridline but keeps your loose columns. The board is two screens wide: swipe,
          scroll or drag empty board sideways, or click the small map, to reach the other half.
          5-min burst starts a five-minute timer bar while you capture; it stops at time and Stop
          ends it early.
        </HelpNote>
        <HelpNote>
          Tap a card to open the Sketch panel, where you can edit its words and draw on it; pull the
          SKETCH tab across to resize it. {MOD_NAME}+click or Shift+click adds or removes cards from
          the selection; click empty board to clear it. Open Colours (top bar) to give the selected
          cards any shade; the dots still set the type. Select two or more cards and press Merge to
          combine them into one; the originals go to Used.
        </HelpNote>
        <HelpNote>
          Drag a card onto Parked to set it aside, onto + New unplaced scene to turn it into a
          scene, or onto a scene to add its words to that scene. Right-click a card, press and hold
          it, or press Use in the Sketch panel to do the same from a menu.
        </HelpNote>
        <div ref={desk} className={styles.desk}>
          <div className={styles.main}>
            <Board
              view={view}
              layout={layout}
              ideas={ideas}
              drag={drag}
              onOpen={panel.open}
              onMenu={openMenu}
            />
            <Parked ideas={story.ideas.all("parked")} over={over} onBringBack={bringBack} />
            <Used ideas={story.ideas.all("used")} onBringBack={bringBack} />
          </div>
          <SceneTargets over={over} />
          <SketchPanel
            panel={panel}
            idea={last}
            onMenu={(place) => last && openMenu(last, place)}
          />
        </div>
      </section>
      {menu && (
        <ContextMenu
          {...menu.place}
          label="Idea menu"
          items={[
            { label: "New scene", run: () => uses.makeScene(menu.id) },
            { label: "Add to scene…", run: () => setAdding(menu.id) },
            { label: "Park", run: () => uses.park(menu.id) },
          ]}
          onClose={() => setMenu(null)}
        />
      )}
      {adding !== null && (
        <AddToScene
          onChoose={(sceneId) => {
            uses.addTo(adding, sceneId);
            setAdding(null);
          }}
          onClose={() => setAdding(null)}
        />
      )}
    </>
  );
}
