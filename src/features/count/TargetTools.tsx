import { useState } from "react";
import type { Card } from "../../model/types.ts";
import { fmtWords, parseWords } from "../../model/words.ts";
import { Story } from "../../model/story.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./Count.module.css";

/** Sets or clears the target of every counted scene at once. */
export function TargetTools({ counted }: { counted: Card[] }) {
  const project = useProject();
  const share = new Story(useStory()).words.equalShare(counted);
  const [typed, setTyped] = useState("");
  const target = parseWords(typed);
  const setAll = (to: number | null) =>
    project.update((story) => story.words.setTargets(counted, to));
  return (
    <div className={styles.tools}>
      <span>
        Targets for all {counted.length} counted {counted.length === 1 ? "scene" : "scenes"}:
      </span>
      <Button
        disabled={!share}
        title="Divides the goal equally across every counted scene, replacing any targets already set"
        onClick={() => setAll(share)}
      >
        Divide goal equally{share > 0 && ` (${fmtWords(share)} each)`}
      </Button>
      <input
        type="number"
        min="0"
        aria-label="Target for every scene"
        placeholder="or a number"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
      />
      <Button disabled={!target} onClick={() => setAll(target)}>
        Set all
      </Button>
      <Button onClick={() => setAll(null)}>Clear all targets</Button>
      <small>Undo reverts these.</small>
    </div>
  );
}
