import { useState, type KeyboardEvent, type RefObject } from "react";
import type { Direction } from "../../model/story/bookOutline.ts";
import { ContextMenu, type MenuPlace } from "../../ui/ContextMenu.tsx";
import { MOD_NAME } from "../../ui/keys.ts";
import styles from "./Book.module.css";
import type { Moves } from "./useBookMoves.ts";

const STEPS = new Map<string, Direction>([
  ["ArrowLeft", -1],
  ["ArrowUp", -1],
  ["ArrowRight", 1],
  ["ArrowDown", 1],
]);

interface MoveButtonProps {
  id: string;
  /** What it moves. */
  name: string;
  symbol: string;
  hint: string;
  moves: Moves;
  ref?: RefObject<HTMLButtonElement | null>;
}

/** Moves a chapter or a part with the arrow keys, or from a menu. */
export function MoveButton({ id, name, symbol, hint, moves, ref }: MoveButtonProps) {
  const [menu, setMenu] = useState<MenuPlace | null>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    const by = STEPS.get(e.key);
    if (!by || !(e.metaKey || e.ctrlKey)) return;
    e.preventDefault();
    moves.step(by);
  };
  return (
    <>
      <button
        ref={ref}
        id={id}
        type="button"
        className={styles.move}
        aria-label={`Move ${name}`}
        aria-haspopup="true"
        title={`${hint} ${MOD_NAME}+arrow keys move it too.`}
        disabled={moves.items.length === 0}
        onKeyDown={onKeyDown}
        onClick={(e) => {
          const { left, bottom } = e.currentTarget.getBoundingClientRect();
          setMenu({ x: left, y: bottom });
        }}
      >
        {symbol}
      </button>
      {menu && (
        <ContextMenu
          {...menu}
          label={`Move ${name}`}
          items={moves.items}
          onClose={() => setMenu(null)}
        />
      )}
    </>
  );
}
