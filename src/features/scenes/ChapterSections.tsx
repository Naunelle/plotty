import { useRef, type ComponentType, type ReactNode } from "react";
import { inScope } from "../../model/cards.ts";
import { sceneGroups, type SceneGroup } from "../../model/sceneGroups.ts";
import type { Card, ChapterScope } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./ChapterSections.module.css";
import view from "./ScenesView.module.css";
import { useChapterColour } from "../workspace/useChapterColour.ts";
import { useIsWide } from "./useIsWide.ts";
import { useReveal } from "./useReveal.ts";
import type { SceneDrag } from "./useSceneDrag.ts";

/** A run of scenes that are placed alike. */
export interface SceneRunProps {
  scenes: Card[];
  /** Names each scene's chapter, where the scenes don't stand under it. */
  chapterOf?: (card: Card) => string;
}

interface ChapterSectionsProps {
  label: string;
  scope: ChapterScope;
  drag: SceneDrag;
  placed: ComponentType<SceneRunProps>;
  /** Unplaced scenes in their own column, and at the end of their chapter. */
  unplaced: ComponentType<SceneRunProps>;
  unplacedInChapter: ComponentType<SceneRunProps>;
  /** What goes above the scenes. */
  children: ReactNode;
  /** For when unplaced scenes stand among the others: extra tools, and which scenes to show. */
  narrow?: { tools: ReactNode; shows: (card: Card) => boolean };
  onEmptySpace?: object;
}

const countLabel = (n: number) => `${n} ${n === 1 ? "scene" : "scenes"}`;

/**
 * The scenes under their chapters. With enough room, unplaced scenes are in a
 * column of their own. Otherwise they are at the end of their chapter.
 */
export function ChapterSections(props: ChapterSectionsProps) {
  const { label, scope, children, onEmptySpace } = props;
  const { cards, chapters } = useStory();
  const root = useRef<HTMLElement>(null);
  const isWide = useIsWide(root);
  useReveal(root);

  const groups = sceneGroups(cards, chapters).filter((g) => inScope(scope, g.chapterId));
  const Body = isWide ? TwoColumns : OneColumn;
  return (
    <section
      ref={root}
      className={view.view}
      aria-label={label}
      data-fill-window={isWide || undefined}
      {...onEmptySpace}
    >
      {children}
      <Body {...props} groups={groups} />
    </section>
  );
}

type BodyProps = ChapterSectionsProps & { groups: SceneGroup[] };

function TwoColumns({ groups, drag, placed: Placed, unplaced: Unplaced }: BodyProps) {
  const project = useProject();
  const { chapterFolds } = useFolds();
  const unplaced = groups.flatMap((g) => g.unplaced);
  const titles = new Map(groups.flatMap((g) => g.unplaced.map((c) => [c.id, g.title])));
  return (
    <div className={styles.columns}>
      <div className={styles.scroller}>
        {groups
          .filter((g) => g.chapterId !== null || g.placed.length > 0)
          .map((group) => (
            <div key={group.key}>
              <ChapterHead group={group} drag={drag} count={group.placed.length} />
              {!chapterFolds.has(group.key) &&
                (group.placed.length > 0 ? (
                  <Placed scenes={group.placed} />
                ) : (
                  <p
                    className={styles.empty}
                    {...drag.zone(`empty ${group.key}`, (id) =>
                      project.update((s) =>
                        s.moves.relocate(id, { act: 1, chapterId: group.chapterId }),
                      ),
                    )}
                  >
                    No placed scenes yet. Drop a scene here.
                  </p>
                ))}
            </div>
          ))}
      </div>
      <section
        className={styles.loose}
        aria-label="Unplaced"
        {...drag.zone("unplaced", (id) =>
          project.update((s) => s.moves.relocate(id, { act: null })),
        )}
      >
        <h2 className={styles.looseHead}>
          Unplaced <span>{countLabel(unplaced.length)}</span>
        </h2>
        <Unplaced scenes={unplaced} chapterOf={(card) => titles.get(card.id) ?? ""} />
        {unplaced.length === 0 && <p className={styles.none}>No unplaced scenes.</p>}
      </section>
    </div>
  );
}

const SHOWS_ALL = { tools: null, shows: () => true };

function OneColumn(props: BodyProps) {
  const { drag, placed: Placed, unplacedInChapter: Unplaced, narrow = SHOWS_ALL } = props;
  const { chapterFolds } = useFolds();
  const groups = props.groups.map((g) => ({
    ...g,
    placed: g.placed.filter(narrow.shows),
    unplaced: g.unplaced.filter(narrow.shows),
  }));
  return (
    <div className={styles.single}>
      {narrow.tools}
      {groups
        .filter((g) => g.placed.length + g.unplaced.length > 0)
        .map((group) => (
          <div key={group.key}>
            <ChapterHead
              group={group}
              drag={drag}
              count={group.placed.length + group.unplaced.length}
            />
            {!chapterFolds.has(group.key) && (
              <>
                {group.placed.length > 0 && <Placed scenes={group.placed} />}
                {group.unplaced.length > 0 && (
                  <div className={styles.looseBlock}>
                    <p>Unplaced ({group.unplaced.length})</p>
                    <Unplaced scenes={group.unplaced} />
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      {groups.every((g) => g.placed.length + g.unplaced.length === 0) && (
        <p className={styles.none}>No scenes to show.</p>
      )}
    </div>
  );
}

const useFolds = () => ({ chapterFolds: useWorkspace().scenesLayout.chapters });

interface ChapterHeadProps {
  group: SceneGroup;
  drag: SceneDrag;
  count: number;
}

/** Stays in view while its scenes scroll. A folded chapter takes scenes at its end. */
function ChapterHead({ group, drag, count }: ChapterHeadProps) {
  const project = useProject();
  const colourOf = useChapterColour();
  const { chapterFolds } = useFolds();
  const isFolded = chapterFolds.has(group.key);
  const zone = drag.zone(`head ${group.key}`, (id) =>
    project.update((s) => s.moves.relocate(id, { act: 1, chapterId: group.chapterId })),
  );
  return (
    <h2 className={styles.head} style={colourOf(group.key)}>
      <button
        type="button"
        aria-expanded={!isFolded}
        title={
          isFolded
            ? "Click to unfold this chapter, or drop a scene here to add it"
            : "Click to fold or unfold this chapter"
        }
        onClick={() => chapterFolds.toggle(group.key)}
        {...(isFolded && zone)}
      >
        <span>
          {isFolded ? "▸" : "▾"} {group.title}
        </span>
        <span className={styles.count}>{countLabel(count)}</span>
      </button>
    </h2>
  );
}
