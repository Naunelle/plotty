import { RichField } from "../../editor/RichField.tsx";
import type { Card, CardTag } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { ROLE_NAMES } from "../scene-fields/roleNames.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Notes.module.css";
import type { NoteTools } from "./useNoteTools.ts";
import { useThreadColours } from "./useThreadColours.ts";

interface ThreadLinkCardProps {
  card: Card;
  link: CardTag;
  tools: NoteTools;
}

/** A thread that runs through the scene, without words that show where. */
export function ThreadLinkCard({ card, link, tools }: ThreadLinkCardProps) {
  const project = useProject();
  const { colours } = useWorkspace();
  const threadColours = useThreadColours();
  const { note: name = "", role = "", comment = "" } = link;
  const roleName = ROLE_NAMES.get(role);
  return (
    <article
      className={styles.link}
      aria-label={`Thread ${name}`}
      style={{ "--thread": threadColours.get(name) }}
    >
      <b>
        {name}
        {roleName && ` · ${roleName}`}
      </b>
      <p className={styles.about}>Linked from the Wheel. No passage marked yet.</p>
      <RichField
        kind="box"
        label="Comment on the thread"
        value={comment}
        placeholder="Comment on this thread link..."
        onChange={(html) => project.update((s) => s.threads.comment(card.id, name, html))}
        onMoreColours={() => colours.show("text")}
      />
      <Button
        title="Highlight a passage in the text first, then press this to bind the thread to it"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => tools.markThread(name, comment)}
      >
        Mark selected passage
      </Button>
    </article>
  );
}
