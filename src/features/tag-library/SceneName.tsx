import { useStory } from "../../state/useProject.ts";
import styles from "./TagLibrary.module.css";
import type { TagScan } from "./useTagScan.ts";

/** Where a scene is in the book, and its title. */
export function SceneName({ id, places }: { id: string; places: TagScan["places"] }) {
  const { cards } = useStory();
  const place = places.get(id);
  return (
    <>
      <small className={styles.place}>{place && `${place.chapter} · ${place.number}`}</small>
      <span className={styles.title}>{cards.find((c) => c.id === id)?.title || "Untitled"}</span>
    </>
  );
}
