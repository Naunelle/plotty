import type { IdeaData } from "../../model/types.ts";
import { dropProps, PARKED } from "./drops.ts";
import styles from "./Ideas.module.css";
import { useIdeaColours } from "./useIdeaColours.ts";

interface SetAsideProps {
  ideas: IdeaData[];
  onBringBack: (id: string) => void;
}

const nameOf = ({ text }: IdeaData) => text || "Idea without words";

/** Ideas that wait below the board. */
export function Parked({ ideas, over, onBringBack }: SetAsideProps & { over: string | null }) {
  const coloursOf = useIdeaColours();
  return (
    <section
      className={`${styles.drop} ${styles.parked}`}
      aria-label="Parked"
      {...dropProps(PARKED, over)}
    >
      <b>Parked</b> <span>drag cards here to set them aside; tap one to bring it back</span>
      <div className={styles.chips}>
        {ideas.map((idea) => (
          <button
            key={idea.id}
            type="button"
            title="Bring back to the board"
            style={coloursOf(idea)}
            onClick={() => onBringBack(idea.id)}
          >
            {nameOf(idea)} ↑
          </button>
        ))}
      </div>
    </section>
  );
}

/** Ideas that became scenes, or part of something else. */
export function Used({ ideas, onBringBack }: SetAsideProps) {
  if (ideas.length === 0) return null;
  return (
    <section className={styles.used} aria-label="Used">
      <b>Used</b> <span>tap to bring an idea back to the board</span>
      <div className={styles.chips}>
        {ideas.map((idea) => (
          <button
            key={idea.id}
            type="button"
            title={idea.note}
            onClick={() => onBringBack(idea.id)}
          >
            {nameOf(idea)}
          </button>
        ))}
      </div>
    </section>
  );
}
