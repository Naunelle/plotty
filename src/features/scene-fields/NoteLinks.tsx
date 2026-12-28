import { draftToText } from "../../model/drafts.ts";
import { extractLinks, linkLabel } from "../../model/links.ts";
import styles from "./SceneFields.module.css";

/** The web addresses in a note, ready to open. */
export function NoteLinks({ html }: { html: string }) {
  const links = extractLinks(draftToText(html));
  if (!links.length) return null;
  return (
    <div className={styles.links}>
      {links.map((address) => (
        <a key={address} href={address} target="_blank" rel="noopener noreferrer" title={address}>
          ↗ {linkLabel(address)}
        </a>
      ))}
    </div>
  );
}
