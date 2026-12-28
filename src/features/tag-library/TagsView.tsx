import { WholeBookNote } from "../chapters/WholeBookNote.tsx";
import type { ViewProps } from "../views/views.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { TagLibrary } from "./TagLibrary.tsx";
import styles from "./TagLibrary.module.css";

export function TagsView({ scope }: ViewProps) {
  const { sceneWindow } = useWorkspace();
  return (
    <section aria-label="Tags" className={styles.view}>
      <WholeBookNote scope={scope} />
      <TagLibrary onOpenScene={sceneWindow.open} />
    </section>
  );
}
