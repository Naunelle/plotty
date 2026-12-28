import type { Autosave } from "../../model/types.ts";
import { autosaveOff, thisTabOnly } from "../../state/autosaveModes.ts";
import { useProject, useProjectSnapshot } from "../../state/useProject.ts";
import { useSetting } from "../../state/useSetting.ts";
import { tipsSeenSetting } from "../../storage/settings.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./Notices.module.css";

const stampOf = (at: number) =>
  new Date(at).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Offers the work that was autosaved in this browser earlier. */
export function RecoveryNotice({ onRestore }: { onRestore: (copy: Autosave) => void }) {
  const project = useProject();
  const { recoverable } = useProjectSnapshot();
  if (recoverable.length === 0) return null;
  return (
    <aside className={`${styles.notice} ${styles.warn}`} aria-label="Autosaved work">
      <span>Autosaved work found in this browser:</span>
      {recoverable.slice(0, 3).map((copy) => (
        <span key={`${copy.kind}:${copy.key}`} className={styles.copy}>
          <b>{copy.title || "Untitled plot"}</b>
          <small>{stampOf(copy.savedAt)}</small>
          <Button kind="restore" title="Open this autosaved copy" onClick={() => onRestore(copy)}>
            ↺ Restore
          </Button>
        </span>
      ))}
      <Button kind="link" onClick={() => project.dismissRecoverable()}>
        Dismiss
      </Button>
    </aside>
  );
}

const TIP = "autosave";

/** Says once that copies are being kept, after the first one. */
export function AutosaveNotice() {
  const project = useProject();
  const { autosave } = useProjectSnapshot();
  const [seen, setSeen] = useSetting(tipsSeenSetting);
  if (autosave.savedAt === null || seen.includes(TIP)) return null;
  const dismiss = () => setSeen([...seen, TIP]);
  return (
    <aside className={`${styles.notice} ${styles.info}`} aria-label="About autosave">
      <span>
        Autosave is on: a copy of your work is now kept in this browser, on this device only. Using
        a shared computer? Keep it to this tab only, or turn it off.
      </span>
      <Button
        onClick={() => {
          project.setAutosaveMode(thisTabOnly);
          dismiss();
        }}
      >
        This tab only
      </Button>
      <Button
        onClick={() => {
          project.setAutosaveMode(autosaveOff);
          dismiss();
        }}
      >
        Turn autosave off
      </Button>
      <Button onClick={dismiss}>Got it</Button>
    </aside>
  );
}
