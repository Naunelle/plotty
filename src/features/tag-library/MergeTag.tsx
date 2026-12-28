import { useState } from "react";
import type { TagData } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./TagLibrary.module.css";

interface MergeTagProps {
  tag: TagData;
  onMerged: (id: string, message: string) => void;
}

/** Moves a tag's scenes and names into another tag, after a second click. */
export function MergeTag({ tag, onMerged }: MergeTagProps) {
  const project = useProject();
  const { tagLib = [] } = useStory();
  const [intoId, setIntoId] = useState("");
  const others = tagLib.filter((t) => t.id !== tag.id);
  const into = others.find((t) => t.id === intoId);
  const merge = ({ id, name }: TagData) => {
    project.update((s) => s.tags.merge(tag.id, id));
    onMerged(id, `Merged “${tag.name}” into “${name}”. Its names are now aliases of “${name}”.`);
  };
  return (
    <>
      <select
        className={styles.select}
        aria-label="Merge into"
        title="Move this tag’s scenes and names into another tag"
        disabled={!others.length}
        value={into?.id ?? ""}
        onChange={(e) => setIntoId(e.target.value)}
      >
        <option value="">Merge into…</option>
        {others.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
      {into && (
        <>
          <Button kind="danger" onClick={() => merge(into)}>
            Merge into {into.name}?
          </Button>
          <Button onClick={() => setIntoId("")}>Cancel</Button>
        </>
      )}
    </>
  );
}
