import type { ChapterSize } from "../../model/story/bookOutline.ts";
import type { Chapter } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { useChapterColour } from "../workspace/useChapterColour.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Book.module.css";
import { MoveButton } from "./MoveButton.tsx";
import { useDragged, useDropPlace } from "./useBookDrag.ts";
import { moveChapterId, type Moves } from "./useBookMoves.ts";

const MOST_SQUARES = 24;

interface ChapterCardProps {
  chapter: Chapter;
  number: number;
  size: ChapterSize;
  isDimmed: boolean;
  moves: Moves;
}

export function ChapterCard({ chapter, number, size, isDimmed, moves }: ChapterCardProps) {
  const { id } = chapter;
  const { colours } = useWorkspace();
  const own = useChapterColour()(id);
  const ref = useDragged<HTMLLIElement>("ch", id);
  const isOver = useDropPlace(ref, { t: "card", id });
  const title = chapter.title || "Untitled chapter";
  const { placed, unplaced, words } = size;
  const count = placed + unplaced;
  return (
    <li
      ref={ref}
      className={styles.chapter}
      data-chapter={id}
      data-over={isOver}
      data-dimmed={isDimmed}
      data-coloured={"--chapter" in own}
      style={own}
    >
      <div className={styles.head}>
        <span className={styles.number}>{number}</span>
        <h3>{title}</h3>
        <MoveButton
          id={moveChapterId(id)}
          name={`chapter ${number}, ${title}`}
          symbol="⋯"
          hint="Move this chapter. You can also drag its card."
          moves={moves}
        />
        <button
          type="button"
          className={styles.colour}
          aria-label={`Colour of chapter ${number}, ${title}`}
          title="Chapter colour: opens the Colours window"
          onClick={() => colours.show("chapter", id)}
        />
      </div>
      <div className={styles.squares} aria-hidden="true">
        {Array.from({ length: Math.min(count, MOST_SQUARES) }, (_, i) => (
          <span key={i} data-placed={i < placed} />
        ))}
        {count > MOST_SQUARES && <small>+{count - MOST_SQUARES}</small>}
      </div>
      <p className={styles.size}>
        {count} scene{count === 1 ? "" : "s"}
        {words > 0 && ` · ${fmtWords(words)} words`}
      </p>
    </li>
  );
}
