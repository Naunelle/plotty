import { useEffect, useRef, useState } from "react";
import styles from "./ContextMenu.module.css";

export interface MenuItem {
  label: string;
  run: () => void;
  /** Something that takes work away asks for a second click, with these words. */
  confirm?: string;
}

export interface MenuPlace {
  x: number;
  y: number;
}

interface ContextMenuProps extends MenuPlace {
  label: string;
  items: MenuItem[];
  onClose: () => void;
}

const ITEM_HEIGHT = 32;

export function ContextMenu({ x, y, label, items, onClose }: ContextMenuProps) {
  const menu = useRef<HTMLUListElement>(null);
  const [armed, setArmed] = useState<string | null>(null);

  useEffect(() => {
    const before = document.activeElement;
    menu.current?.querySelector("button")?.focus({ preventScroll: true });
    return () => {
      if (before instanceof HTMLElement || before instanceof SVGElement)
        before.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const closeElsewhere = (e: Event) => {
      if (e.target instanceof Node && !menu.current?.contains(e.target)) onClose();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener("pointerdown", closeElsewhere, true);
    document.addEventListener("scroll", closeElsewhere, true);
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", closeElsewhere, true);
      document.removeEventListener("scroll", closeElsewhere, true);
      document.removeEventListener("keydown", onKeyDown, true);
    };
  }, [onClose]);

  const choose = (item: MenuItem) => {
    if (item.confirm && armed !== item.label) {
      setArmed(item.label);
      return;
    }
    item.run();
    onClose();
  };

  return (
    <ul
      ref={menu}
      className={styles.menu}
      aria-label={label}
      style={{
        left: Math.max(4, Math.min(x, window.innerWidth - 200)),
        top: Math.max(4, Math.min(y, window.innerHeight - items.length * ITEM_HEIGHT - 16)),
      }}
    >
      {items.map((item, i) => (
        <li key={`${i} ${item.label}`}>
          <button
            type="button"
            data-warns={!!item.confirm}
            data-armed={armed === item.label}
            onClick={() => choose(item)}
          >
            {armed === item.label ? item.confirm : item.label}
          </button>
        </li>
      ))}
    </ul>
  );
}
