/* A section of a story file: a heading and the lines under it. */
import type { ParsedStory, StoryState } from "../../model/types.ts";
import type { Escaping } from "./escaping.ts";

/** A story while it is being read. Sections fill it in as they come. */
export interface Draft {
  story: Omit<ParsedStory, "dichotomyMidHidden"> & { dichotomyMidHidden?: boolean };
  escaping: Escaping;
}

export interface Section {
  name: string;
  /** The text under the heading. Null leaves the section out of the file. */
  write(story: StoryState): string | null;
  read(lines: string[], draft: Draft): void;
}

const SECTION_END = "\n\n";

interface LinesConfig {
  write(story: StoryState): string[];
  /** Reads what follows the "- " on one line. Blank lines are left out. */
  read(value: string, draft: Draft): void;
  /** Which lines count, with the value as the first group. */
  line?: RegExp;
  /** What to write when there are no lines. The heading alone, unless this says otherwise. */
  empty?: string | null;
}

/** A section with one "- " line for each item. */
export class LinesSection implements Section {
  readonly name: string;
  private readonly config: LinesConfig;
  private readonly empty: string | null;

  constructor(name: string, config: LinesConfig) {
    this.name = name;
    this.config = config;
    this.empty = config.empty === undefined ? SECTION_END : config.empty;
  }

  write(story: StoryState): string | null {
    const lines = this.config.write(story);
    if (!lines.length) return this.empty;
    return lines.map((line) => `- ${line}`).join("\n") + SECTION_END;
  }

  read(lines: string[], draft: Draft): void {
    for (const line of lines) {
      const m = line.match(this.config.line ?? /^-\s+(.*)$/);
      if (m && m[1].trim()) this.config.read(m[1], draft);
    }
  }
}
