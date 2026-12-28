import { STICKER_BY, stickersOf } from "../../model/stickers.ts";
import type { Card } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import styles from "./Stamps.module.css";
import { useStampColours } from "./useStampColours.ts";

/** The stamps on a scene. The + Stamp menu removes them too, for those without a mouse. */
export function StampBadges({ card }: { card: Card }) {
  const project = useProject();
  const coloursOf = useStampColours();
  const stamps = stickersOf(card);
  if (!stamps.length) return null;
  return (
    <span className={styles.badges}>
      {stamps.map(({ k, l }) => {
        const type = STICKER_BY[k];
        const removal = {
          onDoubleClick: (e: { stopPropagation: () => void }) => {
            e.stopPropagation();
            project.update((s) => s.scenes.change([card.id], ({ stickers }) => stickers.remove(k)));
          },
        };
        return (
          <span
            key={k}
            className={styles.badge}
            data-stamp={k}
            style={coloursOf(type)}
            title={`${l ? `${l}. ` : ""}Double-click to remove this stamp`}
            {...removal}
          >
            {type.g}
            {l && ` ${l}`}
          </span>
        );
      })}
    </span>
  );
}
