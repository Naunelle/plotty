import { useEffect, useRef, type ReactNode } from "react";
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
import { scrollAcross, useSceneDrag } from "./useSceneDrag.ts";
import { useSceneSelection } from "./useSceneSelection.ts";

const ARROW_STEP = 60;

/** Each chapter is a column of scene titles. */
export function Overview({ scope, setScope, modeSwitch }: ViewProps & { modeSwitch: ReactNode }) {
  const story = useStory();
  const { chapters, cards } = story;
  const { scenesLayout } = useWorkspace();
  const { columns } = scenesLayout;
  const row = useRef<HTMLDivElement>(null);
  const drag = useSceneDrag();
  const order = new Story(story).order.positions();
  const selection = useSceneSelection(
    filterByChapter(
      cards.toSorted((a, b) => order[a.id] - order[b.id]),
      scope,
    ),
  );
  const colourOf = useChapterColour();

  const groups = sceneGroups(cards, chapters);
  const shown = groups.filter((g) => g.chapterId !== null && inScope(scope, g.chapterId));
  const canFold = shown.length > 1;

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
    const group = groups.find((g) => [...g.placed, ...g.unplaced].some((c) => c.id === id));
    if (!group) return;
    if (!inScope(scope, group.chapterId)) setScope("all");
    scenesLayout.showInDetail(id, group.key);
  };

  return (
    <section
      className={view.view}
      aria-label="Scenes overview"
      data-fill-window
      {...clearsOnEmptySpace(selection.clear)}
    >
      <div className={view.switches}>{modeSwitch}</div>
      <TagFilterBar scope={scope} />
      <ClickGuide />
      <HelpNote>
        Each chapter is its own column and scrolls on its own. Double-click a scene to open it in
        Detail. Drag a scene by its grip to move it. Hover between scenes and click + to insert a
        new one there. Choosing a tag above dims the scenes that do not have it. Click a chapter
        header to fold it into a narrow strip, or use "Expand all" / "Collapse all" and the jump
        menu to navigate a long story. Drop a scene onto a folded strip to add it at the end of that
        chapter. Left / Right arrow keys scroll the columns sideways.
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
            aria-label="Jump to a chapter"
            value=""
            onChange={(e) => e.target.value && jumpTo(e.target.value)}
          >
            <option value="">Jump to...</option>
            {shown.map((group) => (
              <option key={group.key} value={group.key}>
                {group.title}
              </option>
            ))}
          </select>
          <Button onClick={() => columns.set([])}>Expand all</Button>
          <Button onClick={() => columns.set(chapters.map((ch) => ch.id))}>Collapse all</Button>
        </div>
      )}
      <div
        ref={row}
        className={styles.columns}
        data-single={!canFold}
        onDragOverCapture={(e) => drag.isDragging && scrollAcross(e)}
      >
        {shown.map((group) =>
          canFold && columns.has(group.key) ? (
            <FoldedColumn
              key={group.key}
              group={group}
              drag={drag}
              onOpen={() => columns.open(group.key)}
            />
          ) : (
            <OpenColumn
              key={group.key}
              group={group}
              drag={drag}
              selection={selection}
              onOpenScene={openInDetail}
              onFold={canFold ? () => columns.toggle(group.key) : null}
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
