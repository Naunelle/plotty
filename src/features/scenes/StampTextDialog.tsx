import { useState } from "react";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./SceneList.module.css";

interface StampTextDialogProps {
  onStamp: (text: string) => void;
  onClose: () => void;
}

/** Asks for the words that an Aa stamp carries. */
export function StampTextDialog({ onStamp, onClose }: StampTextDialogProps) {
  const [text, setText] = useState("");
  const add = () => {
    onStamp(text);
    onClose();
  };
  return (
    <Dialog
      title="Stamp text"
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button onClick={add}>Add stamp</Button>
        </>
      }
    >
      <input
        className={styles.stampText}
        aria-label="Stamp text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") add();
        }}
      />
    </Dialog>
  );
}
