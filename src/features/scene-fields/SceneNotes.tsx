import { RichField } from "../../editor/RichField.tsx";
import { GENERIC_PLACEHOLDER } from "../../model/cards.ts";
import { draftToText } from "../../model/drafts.ts";
import { extractLinks, linkLabel } from "../../model/links.ts";
import type { Card } from "../../model/types.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneFields.module.css";
import { useSceneChange } from "./useSceneChange.ts";

/* The parts of a scene that hold longer text. */

export function SummaryField({ card, kind }: { card: Card; kind: "box" | "paper" }) {
  const change = useSceneChange(card.id);
  const { colours } = useWorkspace();
  return (
    <RichField
      key={card.id}
      kind={kind}
      label="Scene summary"
      value={card.text}
      placeholder={card.placeholder || GENERIC_PLACEHOLDER}
      onChange={(text) => change((scene) => scene.with({ text }))}
      onMoreColours={() => colours.show("text")}
    />
  );
}

export function JotterField({ card }: { card: Card }) {
  const change = useSceneChange(card.id);
  const { colours } = useWorkspace();
  const links = extractLinks(draftToText(card.notes));
  return (
    <>
      <details className={styles.more}>
        <summary>Jotter</summary>
        <RichField
          kind="tallBox"
          label="Jotter"
          value={card.notes}
          placeholder="Jot ideas, quotes or citations here..."
          onChange={(notes) => change((scene) => scene.with({ notes }))}
          onMoreColours={() => colours.show("text")}
        />
      </details>
      {links.length > 0 && (
        <div className={styles.links}>
          {links.map((address) => (
            <a
              key={address}
              href={address}
              target="_blank"
              rel="noopener noreferrer"
              title={address}
            >
              ↗ {linkLabel(address)}
            </a>
          ))}
        </div>
      )}
    </>
  );
}

const QUOTE_LENGTH = 60;

/** The notes on passages of the scene's text. They are written in the Text view. */
export function PassageNoteList({ card: { critique = [] } }: { card: Card }) {
  if (!critique.length) return null;
  return (
    <details className={styles.more}>
      <summary>Passage notes ({critique.length})</summary>
      <ol className={styles.passages}>
        {critique.map(({ id, quote, thread, text }) => (
          <li key={id}>
            {quote && (
              <q>
                {quote.slice(0, QUOTE_LENGTH)}
                {quote.length > QUOTE_LENGTH && "..."}
              </q>
            )}
            {thread && <span className={styles.passageThread}> · {thread}</span>}
            <div>{draftToText(text) || <span className={styles.none}>No note text yet</span>}</div>
          </li>
        ))}
      </ol>
    </details>
  );
}
