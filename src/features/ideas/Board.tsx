import type { BoardLayout } from "../../model/ideaLayouts.ts";
import type { IdeaData } from "../../model/types.ts";
import type { MenuPlace } from "../../ui/ContextMenu.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import { BoardMap } from "./BoardMap.tsx";
import { CardInHand, IdeaCard } from "./IdeaCard.tsx";
import styles from "./Ideas.module.css";
import { useBoardPan } from "./useBoardPan.ts";
import type { BoardView } from "./useBoardView.ts";
import type { CardDrag } from "./useCardDrag.ts";

interface BoardProps {
  view: BoardView;
  layout: BoardLayout;
  ideas: IdeaData[];
  drag: CardDrag;
  onOpen: () => void;
  onMenu: (idea: IdeaData, place: MenuPlace) => void;
}

/** The cards, on a board that can be larger than what is in view. */
export function Board({ view, layout, ideas, drag, onOpen, onMenu }: BoardProps) {
  const { ideas: selection } = useWorkspace();
  const pan = useBoardPan(view.scroller, selection.clear);
  const { dragged } = drag;
  const board = layout.size(view.size, ideas);
  const ids = ideas.map((idea) => idea.id);
  const order = dragged && !dragged.over ? layout.order(ids, dragged.id, dragged.at) : ids;
  const cards = ideas.map((idea) => ({
    idea,
    place: dragged?.id === idea.id ? dragged.at : layout.place(idea, order.indexOf(idea.id)),
  }));
  const inHand = ideas.find((idea) => idea.id === dragged?.id);
  return (
    <div className={styles.frame}>
      <div ref={view.scroller} className={styles.board} onScroll={view.onScroll}>
        <div className={styles.ground} style={{ width: board.w, height: board.h }} {...pan}>
          {cards.map(({ idea, place }) => (
            <IdeaCard
              key={idea.id}
              idea={idea}
              place={place}
              drag={drag}
              onOpen={onOpen}
              onMenu={(at) => onMenu(idea, at)}
            />
          ))}
        </div>
      </div>
      {ideas.length === 0 && <p className={styles.none}>No ideas yet. Type one above.</p>}
      {board.w > view.size.w && <BoardMap view={view} board={board} cards={cards} />}
      {dragged && inHand && <CardInHand idea={inHand} at={dragged.screen} />}
    </div>
  );
}
