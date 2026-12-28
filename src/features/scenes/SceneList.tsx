import { createContext, useContext, useState, type ReactNode } from "react";
import { filterByChapter } from "../../model/cards.ts";
import { Scene } from "../../model/scene.ts";
import { STICKER_TYPES } from "../../model/stickers.ts";
import { Story } from "../../model/story.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { ContextMenu } from "../../ui/ContextMenu.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import type { ViewProps } from "../views/views.ts";
import { ChapterSections, type SceneRunProps } from "./ChapterSections.tsx";
import { ClickGuide } from "./ClickGuide.tsx";
import { clearsOnEmptySpace } from "./emptySpace.ts";
import { SceneRow } from "./SceneRow.tsx";
import view from "./ScenesView.module.css";
import { StampTextDialog } from "./StampTextDialog.tsx";
import { useSceneDrag, type SceneDrag } from "./useSceneDrag.ts";
import { useSceneSelection, type SceneSelection } from "./useSceneSelection.ts";

/** The stamp that carries words of the writer's own. */
const TEXT_STAMP = "t";

const RowContext = createContext<{ drag: SceneDrag; selection: SceneSelection } | null>(null);

/** Every scene on a line of its own. */
export function SceneList({ scope, switches }: ViewProps & { switches: ReactNode }) {
  const project = useProject();
  const story = useStory();
  const drag = useSceneDrag();
  const order = new Story(story).order.positions();
  const selection = useSceneSelection(
    filterByChapter(
      story.cards.toSorted((a, b) => order[a.id] - order[b.id]),
      scope,
    ),
  );
  const { chosen, items, menu } = selection;
  const [asking, setAsking] = useState<string[] | null>(null);

  /** All the chosen scenes end up alike: with the stamp, or without it if they all had it. */
  const stamp = (ids: string[], kind: string, isOn: boolean, label = "") =>
    project.update((s) =>
      s.scenes.change(ids, (scene) =>
        scene.stickers.has(kind) === isOn ? scene.stickers.toggle(kind, label) : scene,
      ),
    );
  const stampItems = STICKER_TYPES.map(({ k, g }) => {
    const ids = chosen.map((c) => c.id);
    const isOn = chosen.every((c) => new Scene(c).stickers.has(k));
    const add = k === TEXT_STAMP ? () => setAsking(ids) : () => stamp(ids, k, false);
    return isOn
      ? { label: `Remove stamp: ${g}`, run: () => stamp(ids, k, true) }
      : { label: `Stamp: ${g}`, run: add };
  });

  return (
    <RowContext value={{ drag, selection }}>
      <ChapterSections
        label="Scene list"
        scope={scope}
        drag={drag}
        placed={RowRun}
        unplaced={RowRun}
        unplacedInChapter={RowRun}
        onEmptySpace={clearsOnEmptySpace(selection.clear)}
      >
        <div className={view.switches}>{switches}</div>
        <ClickGuide />
        <HelpNote>
          A compact list of every scene in story order, grouped under chapter headers (click a
          header to fold it; it stays at the top while you scroll). When the window is wide enough,
          unplaced scenes wait in their own column on the right and the two columns scroll
          separately: drag a scene to a spot between placed scenes to place it (drop it into a
          chapter with no placed scenes on the dashed strip), or drag a placed scene onto the
          Unplaced column to unplace it. In a narrower window, unplaced scenes sit in a dashed block
          at the end of each chapter instead. Drop a row onto a folded chapter’s header to add it at
          the end of that chapter. Each scene is marked with its own colour. Delete removes the
          selected scenes (Undo brings them back).
        </HelpNote>
      </ChapterSections>
      {menu && (
        <ContextMenu
          {...menu}
          label="Scene menu"
          items={[...items.open, ...items.unplace, ...stampItems, ...items.remove]}
        />
      )}
      {asking && (
        <StampTextDialog
          onStamp={(text) => stamp(asking, TEXT_STAMP, false, text)}
          onClose={() => setAsking(null)}
        />
      )}
    </RowContext>
  );
}

function RowRun({ scenes, chapterOf }: SceneRunProps) {
  const row = useContext(RowContext);
  return (
    row &&
    scenes.map((card) => (
      <SceneRow key={card.id} card={card} chapter={chapterOf?.(card)} {...row} />
    ))
  );
}
