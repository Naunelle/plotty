import type { ReactNode } from "react";
import { Segments } from "../../ui/Segments.tsx";
import type { ViewProps } from "../views/views.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { SceneCards } from "./SceneCards.tsx";
import { SceneList } from "./SceneList.tsx";

const STYLES = [
  { id: "cards", label: "Cards", component: SceneCards },
  { id: "list", label: "List", component: SceneList },
] as const;

/** Every scene in full, or on a line of its own. */
export function Detail({ modeSwitch, ...props }: ViewProps & { modeSwitch: ReactNode }) {
  const { scenesLayout } = useWorkspace();
  return STYLES.filter(({ id }) => id === scenesLayout.style).map(({ id, component: Style }) => (
    <Style
      key={id}
      {...props}
      switches={
        <>
          {modeSwitch}
          <Segments
            label="Detail shown as"
            options={STYLES}
            current={id}
            onChoose={scenesLayout.setStyle}
          />
        </>
      }
    />
  ));
}
