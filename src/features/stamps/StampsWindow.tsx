import { useEffect, useState } from "react";
import { STICKER_BY, STICKER_TYPES, stickersOf } from "../../model/stickers.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { stampsPlaceSetting } from "../../storage/settings.ts";
import { Button } from "../../ui/Button.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { useCorner } from "../../ui/useCorner.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./StampsWindow.module.css";
import { useStampColours } from "./useStampColours.ts";

const START = () => ({ left: 16, top: 96 });

/** Picks a stamp to place by clicking scenes. */
export function StampsWindow() {
  const { stamps, filters } = useWorkspace();
  const place = useCorner(stampsPlaceSetting, START);
  const coloursOf = useStampColours();
  return (
    <section ref={place.ref} className={styles.window} style={place.style} aria-label="Stamps">
      <div className={styles.sheet}>
        <div className={styles.frame}>
          <header className={styles.title} title="Drag to move" {...place.title}>
            <h2>Stamps</h2>
            <button type="button" aria-label="Close the Stamps window" onClick={stamps.toggle}>
              ×
            </button>
          </header>
          <p className={styles.postage} aria-hidden="true">
            ★ Postage ★
          </p>
          <div className={styles.kinds}>
            {STICKER_TYPES.map((type) => (
              <button
                key={type.k}
                type="button"
                aria-label={`${type.n} stamp`}
                aria-pressed={stamps.picked === type.k}
                title={
                  stamps.picked === type.k
                    ? "Picked. Click a scene to place it. Click here to put it down"
                    : "Pick this stamp, then click scenes to place it"
                }
                style={coloursOf(type)}
                onClick={() => stamps.pick(type.k)}
              >
                {type.g}
              </button>
            ))}
          </div>
          <input
            className={styles.words}
            value={stamps.label}
            aria-label="Stamp text"
            placeholder="Stamp text (for Aa)"
            title="The words a new Aa stamp carries"
            onChange={(e) => stamps.setLabel(e.target.value)}
          />
          <p className={styles.hint}>
            {stamps.picked && STICKER_BY[stamps.picked]
              ? "Click a scene to place this stamp. Click it again to remove it."
              : "Pick a stamp, then click scenes. With none picked, double-click a stamp to remove it."}
          </p>
          <label className={styles.filter}>
            Dim scenes without
            <select value={filters.stamp} onChange={(e) => filters.setStamp(e.target.value)}>
              <option value="">No dimming</option>
              {STICKER_TYPES.map((type) => (
                <option key={type.k} value={type.k}>
                  {type.g}
                </option>
              ))}
            </select>
          </label>
          <ClearStamps />
          <HelpNote>
            Stamps are small marks you put on scenes (a question, something to fix, a tick, a star,
            a rewrite, or a few words of your own). You decide what each one means. They are saved
            in your .md file. Pick a stamp, then click scenes to place it; click it again on a scene
            to remove it, or double-click any placed stamp. Dim scenes without one kind to find
            them; choose No dimming to stop, or press Clear filters in the top bar. Clear stamps
            removes every stamp from every scene after a warning (Undo brings them back). Drag this
            window by its title.
          </HelpNote>
        </div>
      </div>
    </section>
  );
}

const ASKING_MS = 6000;

function ClearStamps() {
  const project = useProject();
  const { cards } = useStory();
  const [isAsking, setAsking] = useState(false);
  const total = cards.reduce((n, card) => n + stickersOf(card).length, 0);

  useEffect(() => {
    if (!isAsking) return;
    const timer = setTimeout(() => setAsking(false), ASKING_MS);
    return () => clearTimeout(timer);
  }, [isAsking]);

  const clearAll = () => {
    project.update((s) =>
      s.scenes.change(
        s.data.cards.map((c) => c.id),
        ({ stickers }) => stickers.clear(),
      ),
    );
    setAsking(false);
  };

  return (
    <div className={styles.footer}>
      {isAsking ? (
        <span className={styles.asking}>
          Remove all {total} stamp{total === 1 ? "" : "s"}?
          <Button kind="danger" onClick={clearAll}>
            Yes, remove all
          </Button>
          <Button kind="bar" onClick={() => setAsking(false)}>
            Cancel
          </Button>
        </span>
      ) : (
        <button
          type="button"
          className={styles.clear}
          disabled={!total}
          title="Remove every stamp from every scene"
          onClick={() => setAsking(true)}
        >
          Clear stamps
        </button>
      )}
      <span className={styles.total}>
        <b>{total}</b> placed
      </span>
    </div>
  );
}
