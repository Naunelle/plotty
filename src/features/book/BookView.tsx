import { useMemo, useRef } from "react";
import { scopeIds } from "../../model/cards.ts";
import { Scene } from "../../model/scene.ts";
import { Story } from "../../model/story.ts";
import { linkTo } from "../../model/traits/taggable.ts";
import type { BandTarget } from "../../model/types.ts";
import { useStory } from "../../state/useProject.ts";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { TagFilterBar } from "../tags/TagFilterBar.tsx";
import type { ViewProps } from "../views/views.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { BandSection } from "./BandSection.tsx";
import styles from "./Book.module.css";
import { ChapterCard } from "./ChapterCard.tsx";
import { useDropPlace } from "./useBookDrag.ts";
import { useBookMoves } from "./useBookMoves.ts";

/** The outline of the whole book: its parts, and the chapters in them. */
export function BookView({ scope }: ViewProps) {
  const story = useStory();
  const outline = useMemo(() => new Story(story).outline, [story]);
  const bands = useMemo(() => outline.bands(), [outline]);
  const sizes = useMemo(() => outline.sizes(), [outline]);
  const moves = useBookMoves(bands);
  const isDimmed = useDimmedChapters();
  const chapters = new Map(story.chapters.map((c) => [c.id, c]));
  const order = bands.flatMap((b) => b.chs);

  return (
    <div className={styles.view}>
      <TagFilterBar scope="all" />
      {scopeIds(scope) !== null && (
        <p className={styles.whole}>
          This is the whole book. The chapters you chose above only narrow the other views.
        </p>
      )}
      <HelpNote>
        Choosing a tag above dims the chapters that have no scene with it. The book’s outline. Drag
        a chapter card onto another card to place it before that one, or onto a Part to add it at
        the end. Drag a Part by its ⋮⋮ handle to move the whole Part. Without a mouse, press ⋯ or ⋮⋮
        for a menu. Double-click a Part’s name to rename it; the × removes the Part and keeps its
        chapters. The order of the cards here is the order of the chapters in the book.
      </HelpNote>
      {bands.map((band) => (
        <BandSection
          key={band.key}
          band={band}
          first={order.indexOf(band.chs[0]) + 1}
          moves={moves.ofBand(band)}
        >
          {band.chs.map((id) => {
            const chapter = chapters.get(id);
            const size = sizes.get(id);
            if (!chapter || !size) return null;
            return (
              <ChapterCard
                key={id}
                chapter={chapter}
                number={order.indexOf(id) + 1}
                size={size}
                isDimmed={isDimmed(id)}
                moves={moves.ofChapter(id, band)}
              />
            );
          })}
        </BandSection>
      ))}
      <div className={styles.zones}>
        <DropZone target={{ t: "new" }}>Drop a chapter here to start a new Part</DropZone>
        <DropZone target={{ t: "none" }}>Drop a chapter here to leave it without a Part</DropZone>
      </div>
    </div>
  );
}

/** Says which chapters have no scene with the chosen tag. */
function useDimmedChapters() {
  const { cards } = useStory();
  const { tag } = useWorkspace().filters;
  if (!tag) return () => false;
  const tagged = new Set(
    cards.filter((c) => new Scene(c).tags.has(linkTo(tag.id))).map((c) => c.chapterId),
  );
  return (id: string) => !tagged.has(id);
}

function DropZone({ target, children }: { target: BandTarget; children: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const isOver = useDropPlace(ref, target);
  return (
    <p ref={ref} className={styles.zone} data-over={isOver}>
      {children}
    </p>
  );
}
