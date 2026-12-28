import { useMemo } from "react";
import { filterByChapter } from "../../model/cards.ts";
import { Story } from "../../model/story.ts";
import { fmtWords } from "../../model/words.ts";
import { useStory } from "../../state/useProject.ts";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { WholeBookNote } from "../chapters/WholeBookNote.tsx";
import { TagFilterNote } from "../tags/TagFilterNote.tsx";
import type { ViewProps } from "../views/views.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Count.module.css";
import { PaceChart } from "./PaceChart.tsx";
import { SceneTable } from "./SceneTable.tsx";
import { TargetTools } from "./TargetTools.tsx";
import { Totals } from "./Totals.tsx";

/** Words and targets, for the book and for each scene. */
export function CountView({ scope }: ViewProps) {
  const data = useStory();
  const { withUnplaced, setWithUnplaced, counts } = useWorkspace().wordCount;
  const story = useMemo(() => new Story(data), [data]);
  const scenes = useMemo(() => story.order.sort(data.cards, (c) => c.id), [story, data]);
  const counted = scenes.filter(counts);
  const stats = story.words.stats(counted);
  const { goal, autoCount, autoEach, remaining } = stats;

  return (
    <>
      <TagFilterNote />
      <section aria-label="Count" className={styles.view}>
        <WholeBookNote scope={scope}>
          The totals and targets are for the whole book. The table lists only the chapters you chose
          above.
        </WholeBookNote>
        <HelpNote>
          A scene with text is counted for you. For a scene that you write in other software, enter
          its word count here. Scenes you haven’t written yet share what’s left of the goal equally,
          so their targets change as written scenes run long or short. Type a target on any scene to
          set its share yourself. The Word count button in the bar above every view opens this page.
          Tick “Include unplaced” to count scenes that are not on the wheel.
        </HelpNote>
        <Totals stats={stats} />
        <TargetTools counted={counted} />
        <label className={styles.unplaced}>
          <input
            type="checkbox"
            checked={withUnplaced}
            onChange={(e) => setWithUnplaced(e.target.checked)}
          />
          Include unplaced scenes in the totals
        </label>
        <SceneTable
          scenes={filterByChapter(scenes, scope)}
          shareOf={(card) => (counts(card) ? stats.targetOf(card) : null)}
        />
        {!!goal && autoCount > 0 && (
          <p className={styles.shares}>
            {autoCount} unwritten {autoCount === 1 ? "scene shares" : "scenes share"} the remaining{" "}
            {fmtWords(remaining)} words: about {fmtWords(autoEach)} each.
          </p>
        )}
        <PaceChart counted={counted} goal={goal ?? 0} />
      </section>
    </>
  );
}
