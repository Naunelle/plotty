import type { ComponentType } from "react";
import { VIEWS } from "../../storage/preferences.ts";
import { NotMovedYet } from "./NotMovedYet.tsx";

interface ViewProps {
  /** The view's own name. */
  name: string;
}

export interface View {
  id: string;
  component: ComponentType<ViewProps>;
}

/** Every view, by the name on its tab. A view replaces NotMovedYet when it moves over. */
export const views: View[] = VIEWS.map((id) => ({ id, component: NotMovedYet }));
