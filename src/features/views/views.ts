import type { ComponentType } from "react";
import { VIEWS } from "../../storage/preferences.ts";
import type { ChapterScope } from "../../model/types.ts";
import { WheelView } from "../wheel/WheelView.tsx";
import { BookView } from "../book/BookView.tsx";
import { CountView } from "../count/CountView.tsx";
import { IdeasView } from "../ideas/IdeasView.tsx";
import { StavesView } from "../staves/StavesView.tsx";
import { TagsView } from "../tag-library/TagsView.tsx";
import { ScenesView } from "../scenes/ScenesView.tsx";
import { TextView } from "../text/TextView.tsx";
import { ThreadsView } from "../threads/ThreadsView.tsx";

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

const components: Record<string, View["component"]> = {
  Scenes: ScenesView,
  Wheel: WheelView,
  Text: TextView,
  Book: BookView,
  Threads: ThreadsView,
  Tags: TagsView,
  Count: CountView,
  Staves: StavesView,
  Ideas: IdeasView,
};

/** Every view, by the name on its tab. */
export const views: View[] = VIEWS.map((id) => ({ id, component: components[id] }));
