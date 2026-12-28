import { Segments } from "../../ui/Segments.tsx";
import type { ViewProps } from "../views/views.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { Detail } from "./Detail.tsx";
import { Overview } from "./Overview.tsx";
import styles from "./ScenesView.module.css";

const MODES = [
  { id: "overview", label: "Overview", component: Overview },
  { id: "detail", label: "Detail", component: Detail },
] as const;

/** The scenes as short titles in columns, or in full. */
export function ScenesView(props: ViewProps) {
  const { scenesLayout } = useWorkspace();
  return MODES.filter(({ id }) => id === scenesLayout.mode).map(({ id, component: Mode }) => (
    <Mode
      key={id}
      {...props}
      modeSwitch={
        <span
          className={styles.switch}
          title="Overview shows each chapter as its own scrolling column of scenes; Detail shows the full scene cards. Double-click a scene in Overview to open it in Detail."
        >
          <Segments
            label="Scenes shown as"
            options={MODES}
            current={id}
            onChoose={scenesLayout.setMode}
          />
        </span>
      }
    />
  ));
}
