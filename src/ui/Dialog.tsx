import { useEffect, useId, useRef, type ReactNode } from "react";
import styles from "./Dialog.module.css";

interface DialogProps {
  title: string;
  children: ReactNode;
  /**
   * The safe choice comes first, because the first button gets the focus.
   * Put data-first-focus on something in the dialog to give it the focus instead.
   */
  actions: ReactNode;
  onClose: () => void;
}

export function Dialog({ title, children, actions, onClose }: DialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const footer = useRef<HTMLElement>(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    const first = element?.querySelector<HTMLElement>("[data-first-focus]");
    (first ?? footer.current?.querySelector("button"))?.focus();
    return () => element?.close();
  }, []);

  // A click on the dialog element itself, not on something in it, is on the backdrop.
  useEffect(() => {
    const element = dialog.current;
    const closeFromBackdrop = (e: MouseEvent) => {
      if (element && e.target === element && !isInside(element, e)) onClose();
    };
    element?.addEventListener("click", closeFromBackdrop);
    return () => element?.removeEventListener("click", closeFromBackdrop);
  }, [onClose]);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      <div className={styles.body}>{children}</div>
      <footer ref={footer} className={styles.actions}>
        {actions}
      </footer>
    </dialog>
  );
}

function isInside(element: Element, e: MouseEvent): boolean {
  const box = element.getBoundingClientRect();
  return (
    e.clientX >= box.left &&
    e.clientX <= box.right &&
    e.clientY >= box.top &&
    e.clientY <= box.bottom
  );
}
