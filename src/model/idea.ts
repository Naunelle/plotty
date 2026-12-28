import { Entity } from "./entity.ts";
import { uid } from "./id.ts";
import { Sketched } from "./traits/sketched.ts";
import type { IdeaData } from "./types.ts";

/** How long a sketch may get in the story file, in characters. */
export const INK_LIMIT = 100 * 1024;

/** A quick note or sketch on the board, which can turn into a scene. */
export class Idea extends Entity<IdeaData> {
  readonly sketch = new Sketched<Idea>(this, { limit: INK_LIMIT });
}

export function blankIdea(over: Partial<IdeaData>): IdeaData {
  return {
    id: over.id ?? uid(),
    type: "Event",
    x: 0,
    y: 0,
    status: "board",
    text: "",
    note: "",
    ink: "",
    colour: "",
    extra: [],
    ...over,
  };
}

const TITLE_LENGTH = 80;

/** What a scene made from an idea is called: the idea's first line. */
export const titleFrom = (text: string): string =>
  (text.split("\n")[0] || "New idea").slice(0, TITLE_LENGTH);

/** What the title leaves out goes in the summary, together with the rest. */
export const summaryFrom = (text: string): string =>
  text.length > TITLE_LENGTH || text.includes("\n") ? text : "";
