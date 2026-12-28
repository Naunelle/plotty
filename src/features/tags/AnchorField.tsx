import { useState } from "react";
import { Button } from "../../ui/Button.tsx";
import styles from "./Tags.module.css";

interface AnchorFieldProps {
  anchor: string;
  onSave: (name: string) => void;
  onClose: () => void;
}

/** The name in a scene's text that a tag stands for. Left empty, the tag is for the whole scene. */
export function AnchorField({ anchor, onSave, onClose }: AnchorFieldProps) {
  const [name, setName] = useState(anchor);
  return (
    <form
      className={styles.anchor}
      onSubmit={(e) => {
        e.preventDefault();
        onSave(name);
        onClose();
      }}
    >
      <input
        // oxlint-disable-next-line jsx-a11y/no-autofocus -- it opens in place of the button that was pressed
        autoFocus
        aria-label="Name in the text"
        placeholder="Name in the text (empty = whole scene)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          // Or it would close the dialog around it too.
          e.preventDefault();
          onClose();
        }}
      />
      <Button onClick={(e) => e.currentTarget.form?.requestSubmit()}>Save</Button>
      <Button onClick={onClose}>Cancel</Button>
    </form>
  );
}
