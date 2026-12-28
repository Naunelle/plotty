import { draftToText } from "../../model/drafts.ts";
import { Story } from "../../model/story.ts";
import { DICHOTOMY_DEFAULT } from "../../model/structure.ts";
import type { Card } from "../../model/types.ts";
import { wordsLine } from "../../model/wheel.ts";
import { useStory } from "../../state/useProject.ts";
import styles from "./Wheel.module.css";

interface SceneDetailsProps {
  cards: Card[];
  pinned: string[];
  onUnpin: (id: string) => void;
}

/** What there is to know about some scenes, in a pile beside the wheel. */
export function SceneDetails({ cards, pinned, onUnpin }: SceneDetailsProps) {
  const story = useStory();
  const quarters = new Story(story).colours.quarters();
  const words = story.dichotomy?.length === 8 ? story.dichotomy : DICHOTOMY_DEFAULT;
  const placeOf = ({ id, chapterId }: Card) => {
    const chapter = story.chapters.find((ch) => ch.id === chapterId)?.title ?? "No chapter";
    const quarter = quarters.get(id);
    return quarter === undefined ? `Unplaced · ${chapter}` : `${chapter} · ${words[4 + quarter]}`;
  };
  return (
    <div className={styles.details}>
      {cards.map((card) => (
        <button
          type="button"
          key={card.id}
          data-pinned={pinned.includes(card.id)}
          onClick={() => onUnpin(card.id)}
        >
          <strong>{card.title || "Untitled"}</strong>
          <span className={styles.summary}>{draftToText(card.text)}</span>
          <span>{wordsLine(card)}</span>
          <span>
            {card.tags
              .filter((t) => t.type === "Thread")
              .map((t) => t.note)
              .join(", ")}
          </span>
          <span>{placeOf(card)}</span>
        </button>
      ))}
    </div>
  );
}
