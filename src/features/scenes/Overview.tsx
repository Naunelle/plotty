import { useEffect, useRef, type ReactNode } from "react";
import { chapterColumns, UNPLACED_KEY, unplacedColumn } from "../../model/boardColumns.ts";
import { filterByChapter, inScope } from "../../model/cards.ts";
import { sceneGroups } from "../../model/sceneGroups.ts";
import { Story } from "../../model/story.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { ContextMenu } from "../../ui/ContextMenu.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { isTyping } from "../../ui/isTyping.ts";
import { TagFilterBar } from "../tags/TagFilterBar.tsx";
import type { ViewProps } from "../views/views.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { ClickGuide } from "./ClickGuide.tsx";
import { clearsOnEmptySpace } from "./emptySpace.ts";
import styles from "./Overview.module.css";
import { FoldedColumn, OpenColumn } from "./OverviewColumn.tsx";
import view from "./ScenesView.module.css";
import { useChapterColour } from "../workspace/useChapterColour.ts";
import { useIsWide } from "./useIsWide.ts";
import { scrollAcross, useSceneDrag } from "./useSceneDrag.ts";
import { useSceneSelection } from "./useSceneSelection.ts";

const ARROW_STEP = 60;

/** Each chapter is a column of scene titles, and the unplaced scenes are the last one. */
export function Overview({ scope, setScope, modeSwitch }: ViewProps & { modeSwitch: ReactNode }) {
  const story = useStory();
  const { chapters, cards } = story;
  const { scenesLayout } = useWorkspace();
  const { columns } = scenesLayout;
  const root = useRef<HTMLElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const isWide = useIsWide(root);
  const drag = useSceneDrag();
  const order = new Story(story).order.positions();
  const selection = useSceneSelection(
    filterByChapter(
      cards.toSorted((a, b) => order[a.id] - order[b.id]),
      scope,
    ),
  );
  const colourOf = useChapterColour();

  const shown = chapterColumns(cards, chapters, scope);
  const unplaced = unplacedColumn(cards, chapters, scope);
  const canFold = shown.length > 1;
  /** Folds these chapters and no others. The unplaced scenes stay as they are. */
  const foldChapters = (keys: string[]) =>
    columns.set(columns.has(UNPLACED_KEY) ? [...keys, UNPLACED_KEY] : keys);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || !row.current) return;
      if (e.key === "ArrowRight") row.current.scrollLeft += ARROW_STEP;
      if (e.key === "ArrowLeft") row.current.scrollLeft -= ARROW_STEP;
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const jumpTo = (key: string) => {
    columns.open(key);
    // The column has to be there before it can be scrolled to.
    requestAnimationFrame(() => {
      row.current
        ?.querySelector(`[data-column="${CSS.escape(key)}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    });
  };

  const openInDetail = (id: string) => {
    const group = sceneGroups(cards, chapters).find((g) =>
      [...g.placed, ...g.unplaced].some((c) => c.id === id),
    );
    if (!group) return;
    if (!inScope(scope, group.chapterId)) setScope("all");
    scenesLayout.showInDetail(id, group.key);
  };

  return (
    <section
      ref={root}
      className={view.view}
      aria-label="Scenes overview"
      data-fill-window
      {...clearsOnEmptySpace(selection.clear)}
    >
      <div className={view.switches}>{modeSwitch}</div>
      <TagFilterBar scope={scope} />
      <ClickGuide />
      <HelpNote>
        Each chapter is its own column and scrolls on its own. Scenes without a place in the story
        yet wait in the Unplaced column at the end: drag one into a chapter to place it, or drag a
        scene to Unplaced to take it out again. It still belongs to its chapter. Double-click a
        scene to open it in Detail. Drag a scene by its grip to move it. Hover between scenes and
        click + to insert a new one there. Choosing a tag above dims the scenes that do not have it.
        Click a chapter header to fold it into a narrow strip, or use "Expand all" / "Collapse all"
        and the jump menu to navigate a long story. Drop a scene onto a folded strip to add it at
        the end of that chapter. Left / Right arrow keys scroll the columns sideways.
      </HelpNote>
      {canFold && (
        <div className={styles.navigation}>
          <div className={styles.map}>
            {shown.map((group) => (
              <button
                key={group.key}
                type="button"
                aria-label={`Go to ${group.title}`}
                title={group.title}
                data-folded={columns.has(group.key)}
                style={colourOf(group.key)}
                onClick={() => jumpTo(group.key)}
              />
            ))}
          </div>
          <select
            aria-label="Jump to a column"
            value=""
            onChange={(e) => e.target.value && jumpTo(e.target.value)}
          >
            <option value="">Jump to...</option>
            {[...shown, unplaced].map(({ key, title }) => (
              <option key={key} value={key}>
                {title}
              </option>
            ))}
          </select>
          <Button onClick={() => foldChapters([])}>Expand all</Button>
          <Button onClick={() => foldChapters(chapters.map((ch) => ch.id))}>Collapse all</Button>
        </div>
      )}
      <div
        ref={row}
        className={styles.columns}
        data-single={!canFold}
        data-pinned={isWide}
        onDragOverCapture={(e) => drag.isDragging && scrollAcross(e)}
      >
        {[...shown, unplaced].map((column) =>
          canFold && columns.has(column.key) ? (
            <FoldedColumn
              key={column.key}
              column={column}
              drag={drag}
              onOpen={() => columns.open(column.key)}
            />
          ) : (
            <OpenColumn
              key={column.key}
              column={column}
              drag={drag}
              selection={selection}
              onOpenScene={openInDetail}
              onFold={canFold ? () => columns.toggle(column.key) : null}
            />
          ),
        )}
      </div>
      {selection.menu && (
        <ContextMenu
          {...selection.menu}
          label="Scene menu"
          items={Object.values(selection.items).flat()}
        />
      )}
    </section>
  );
}
