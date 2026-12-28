import { useId, useState } from "react";
import { useStory } from "../../state/useProject.ts";
import styles from "./ThreadWindow.module.css";

interface ThreadNameProps {
  name: string;
  /** Called with a name that is new and isn't empty. */
  onRename: (to: string) => void;
}

/** The name of a thread. Return or leaving the field keeps a new one, unless it is taken. */
export function ThreadName({ name, onRename }: ThreadNameProps) {
  const { threads } = useStory();
  const [typed, setTyped] = useState({ for: name, text: name });
  const [refused, setRefused] = useState("");
  const errorId = useId();
  const text = typed.for === name ? typed.text : name;
  const type = (next: string) => {
    setTyped({ for: name, text: next });
    setRefused("");
  };
  const commit = () => {
    const to = text.trim();
    if (!to || to === name) type(name);
    else if (threads.includes(to)) setRefused(to);
    else onRename(to);
  };
  const isRefused = refused === text.trim() && refused !== "";
  return (
    <div className={styles.name}>
      <input
        aria-label="Thread name"
        aria-invalid={isRefused}
        aria-describedby={isRefused ? errorId : undefined}
        value={text}
        onChange={(e) => type(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit();
          if (e.key === "Escape") type(name);
        }}
      />
      {isRefused && (
        <p id={errorId} role="alert">
          A thread with that name already exists.
        </p>
      )}
    </div>
  );
}
