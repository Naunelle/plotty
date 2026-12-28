import type { ComponentType } from "react";
import { VIEWS } from "../../storage/preferences.ts";
import type { ChapterScope } from "../../model/types.ts";
import { WheelView } from "../wheel/WheelView.tsx";
import { BookView } from "../book/BookView.tsx";
import { CountView } from "../count/CountView.tsx";
import { StavesView } from "../staves/StavesView.tsx";
import { TagsView } from "../tag-library/TagsView.tsx";
import { ScenesView } from "../scenes/ScenesView.tsx";
import { TextView } from "../text/TextView.tsx";
import { ThreadsView } from "../threads/ThreadsView.tsx";
import { NotMovedYet } from "./NotMovedYet.tsx";

export interface ViewProps {
  /** The view's own name. */
  name: string;
  /** The chapters that are chosen. */
  scope: ChapterScope;
  setScope: (scope: ChapterScope) => void;
}

export interface View {
  id: string;
  component: ComponentType<ViewProps>;
}

const moved: Record<string, View["component"]> = {
  Scenes: ScenesView,
  Wheel: WheelView,
  Text: TextView,
  Book: BookView,
  Threads: ThreadsView,
  Tags: TagsView,
  Count: CountView,
  Staves: StavesView,
};

/** Every view, by the name on its tab. A view replaces NotMovedYet when it moves over. */
export const views: View[] = VIEWS.map((id) => ({ id, component: moved[id] ?? NotMovedYet }));
