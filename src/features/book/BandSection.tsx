import { useRef, useState, type ReactNode } from "react";
import type { Band } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { NameInput } from "../../ui/NameInput.tsx";
import { RemovePart } from "../chapters/RemovePart.tsx";
import styles from "./Book.module.css";
import { MoveButton } from "./MoveButton.tsx";
import { useDragged, useDropPlace } from "./useBookDrag.ts";
import { moveBandId, type Moves } from "./useBookMoves.ts";

interface BandSectionProps {
  band: Band;
  /** The number of its first chapter. */
  first: number;
  moves: Moves;
  children: ReactNode;
}

/** A part with its chapters, or chapters that follow each other without a part. */
export function BandSection({ band, first, moves, children }: BandSectionProps) {
  const { key, partId, chs } = band;
  const name = band.name ?? "No Part";
  const section = useRef<HTMLElement>(null);
  const grip = useDragged<HTMLButtonElement>("part", key, section);
  const isOver = useDropPlace(section, { t: "band", key });
  const last = first + chs.length - 1;
  return (
    <section
      ref={section}
      className={styles.band}
      data-part={!!partId}
      data-over={isOver}
      aria-label={name}
    >
      <header className={styles.bandHead}>
        <MoveButton
          ref={grip}
          id={moveBandId(band)}
          name={name}
          symbol="⋮⋮"
          hint="Drag to move this whole Part."
          moves={moves}
        />
        {partId ? <PartName id={partId} name={name} /> : <h2>{name}</h2>}
        <small>{first === last ? `Chapter ${first}` : `Chapters ${first}–${last}`}</small>
        {partId && <RemovePart part={{ id: partId, name }} className={styles.remove} />}
      </header>
      <ol className={styles.chapters}>{children}</ol>
    </section>
  );
}

function PartName({ id, name }: { id: string; name: string }) {
  const project = useProject();
  const [isRenaming, setRenaming] = useState(false);
  if (isRenaming)
    return (
      <NameInput
        label="Part name"
        initial={name}
        onName={(next) => project.update((story) => story.parts.rename(id, next))}
        onDone={() => setRenaming(false)}
      />
    );
  return (
    <h2>
      <button
        type="button"
        className={styles.name}
        title="Double-click to rename"
        onDoubleClick={() => setRenaming(true)}
        // Return is a click that no mouse made. It renames too, because a keyboard can't double-click.
        onClick={(e) => {
          if (e.detail === 0) setRenaming(true);
        }}
      >
        {name}
      </button>
    </h2>
  );
}
