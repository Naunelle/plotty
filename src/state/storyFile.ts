/** What a story file on disk holds, compared with the open story. */
export class StoryFile {
  #name: string | null = null;
  #md: string;

  constructor(md: string) {
    this.#md = md;
  }

  get name(): string | null {
    return this.#name;
  }

  differsFrom(md: string): boolean {
    return md !== this.#md;
  }

  /** The story now matches a file with this name. No name means that it has no file yet. */
  match(md: string, name: string | null): void {
    this.#md = md;
    this.#name = name;
  }
}

/** A file name made from the story's title, without characters that file names can't have. */
export function fileNameFor(title: string | undefined): string {
  const safe = (title ?? "")
    // oxlint-disable-next-line no-control-regex -- control characters are not allowed in file names
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return `${safe || "story-plot"}.md`;
}
