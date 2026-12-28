import { useEffect, useRef, useState, type RefObject } from "react";

interface Popup<E extends HTMLElement> {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  /** Goes on the element that holds both the button and the popup. */
  ref: RefObject<E | null>;
}

/** Something that opens from a button, and closes with Escape or a click elsewhere. */
export function usePopup<E extends HTMLElement>(): Popup<E> {
  const [isOpen, setOpen] = useState(false);
  const ref = useRef<E>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onMouseDown = (e: MouseEvent) => {
      if (e.target instanceof Node && !ref.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Or it would close the dialog around the popup too.
      e.preventDefault();
      setOpen(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onMouseDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  return { isOpen, toggle: () => setOpen(!isOpen), close: () => setOpen(false), ref };
}
