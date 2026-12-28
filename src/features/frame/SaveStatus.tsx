import { AUTOSAVE_MODES } from "../../state/autosaveModes.ts";
import type { AutosaveStatus } from "../../state/autosaver.ts";
import { useProject, useProjectSnapshot } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { usePopup } from "../../ui/usePopup.ts";
import styles from "./SaveStatus.module.css";
import { useSecondClick } from "../../ui/useSecondClick.ts";

const timeOf = (at: number) =>
  new Date(at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function describe({ mode, ok, savedAt }: AutosaveStatus): string {
  if (!ok) return "autosave unavailable";
  return savedAt === null ? mode.waiting : mode.saved(timeOf(savedAt));
}

export function SaveStatus() {
  const { dirty, autosave } = useProjectSnapshot();
  const popup = usePopup<HTMLSpanElement>();
  return (
    <span ref={popup.ref} className={styles.status}>
      <output
        className={dirty ? styles.dirty : undefined}
        title={
          dirty
            ? "Changes since you last exported or imported a .md file. Export to keep a file copy."
            : "No changes since the last export or import"
        }
      >
        {dirty ? "● Not exported" : "✓ Exported"} · {describe(autosave)}
      </output>
      <Button aria-expanded={popup.isOpen} title="Autosave settings" onClick={popup.toggle}>
        Autosave
      </Button>
      {popup.isOpen && <AutosaveSettings current={autosave.mode.id} />}
    </span>
  );
}

function AutosaveSettings({ current }: { current: string }) {
  const project = useProject();
  const remove = useSecondClick(() => project.deleteAutosaves());
  return (
    <div className={styles.panel}>
      <fieldset className={styles.modes}>
        <legend>Autosave</legend>
        {AUTOSAVE_MODES.map((mode) => (
          <label key={mode.id}>
            <input
              type="radio"
              name="autosave-mode"
              checked={mode.id === current}
              onChange={() => project.setAutosaveMode(mode)}
            />
            <span>
              <b>{mode.label}</b>
              {mode.note}
            </span>
          </label>
        ))}
      </fieldset>
      <p>
        <b>Privacy.</b> Saved copies stay on this device, inside this browser, and nothing is sent
        anywhere. Anyone who can open this browser on this computer can read saved copies, so on a
        shared computer choose “This tab only” or Off. Private (incognito) windows don’t keep copies
        after you close them.
      </p>
      <p>
        To remove copies yourself: use the button below, or clear this site’s data in your browser’s
        privacy settings. Switching to “This tab only” or Off doesn’t delete copies already saved.
      </p>
      <Button onClick={remove.click}>
        {remove.isArmed ? "Click again to delete" : "Delete autosaved copies"}
      </Button>
    </div>
  );
}
