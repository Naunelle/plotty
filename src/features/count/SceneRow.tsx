import type { Card } from "../../model/types.ts";
import { fmtWords, parseWords } from "../../model/words.ts";
import { useSceneChange } from "../scene-fields/useSceneChange.ts";
import { WordsInput } from "../scene-fields/WordsInput.tsx";
import { useChapterColour } from "../workspace/useChapterColour.ts";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Count.module.css";

interface SceneRowProps {
  card: Card;
  chapter?: string;
  isCounted: boolean;
  target: number | null;
  /** The words of the longest scene. Without a target, progress is measured against it. */
  longest: number;
}

export function SceneRow({ card, chapter, isCounted, target, longest }: SceneRowProps) {
  const change = useSceneChange(card.id);
  const targetFor = useSceneTarget();
  const colourOf = useChapterColour();
  const { filters } = useWorkspace();
  const title = card.title || "Untitled";
  const words = card.words ?? 0;
  const full = card.wordTarget || target || longest;
  return (
    <tr data-uncounted={!isCounted} data-dimmed={filters.dims(card)} {...targetFor(card.id)}>
      <th scope="row">
        <button
          type="button"
          title="Edit scene and the scene text panel follow the scene you click"
        >
          {title}
        </button>
        {!isCounted && <small> · unplaced, not counted</small>}
      </th>
      <td className={styles.chapter} style={colourOf(card.chapterId ?? "")}>
        {chapter}
      </td>
      <td>
        <WordsInput card={card} aria-label={`Words of ${title}`} />
      </td>
      <td>
        <input
          type="number"
          min="0"
          aria-label={`Target of ${title}`}
          placeholder={target === null ? "auto" : `~${fmtWords(target)}`}
          value={card.wordTarget ?? ""}
          onChange={(e) =>
            change((scene) => scene.with({ wordTarget: parseWords(e.target.value) }))
          }
        />
      </td>
      <td>
        <progress aria-label={`Progress of ${title}`} max={full} value={Math.min(words, full)} />
      </td>
    </tr>
  );
}
