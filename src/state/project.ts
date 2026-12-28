import { Story, newStory } from "../model/story.ts";
import type { Autosave, Card, StoryState } from "../model/types.ts";
import { readAutosaves } from "../storage/autosave.ts";
import { cardsToMarkdown } from "../storage/markdown.ts";
import { openStory } from "../storage/openStory.ts";
import type { AutosaveMode } from "./autosaveModes.ts";
import { Autosaver, type AutosaveStatus } from "./autosaver.ts";
import { History } from "./history.ts";
import { Published } from "./published.ts";
import { StoryFile, fileNameFor } from "./storyFile.ts";

export interface ProjectSnapshot {
  story: StoryState;
  canUndo: boolean;
  canRedo: boolean;
  /** Changed since the last export or import. */
  dirty: boolean;
  fileName: string | null;
  autosave: AutosaveStatus;
  /** Copies found at start-up, until one is restored or something changes. */
  recoverable: Autosave[];
}

/**
 * The open story: its history, its file and its autosaved copy.
 * Screens read the snapshot and change the story only through this.
 */
export class Project {
  readonly #startMd: string;
  #md: string;
  #recoverable = readAutosaves();

  readonly #history: History<StoryState>;
  readonly #file: StoryFile;
  readonly #autosaver: Autosaver;
  readonly #published: Published<ProjectSnapshot>;

  readonly getSnapshot: () => ProjectSnapshot;
  readonly subscribe: (listener: () => void) => () => void;

  constructor(start: StoryState) {
    this.#startMd = this.#md = cardsToMarkdown(start);
    this.#history = new History(start, { limit: 100, groupMs: 700 });
    this.#file = new StoryFile(this.#md);
    this.#autosaver = new Autosaver({
      read: () => ({ title: this.#history.current.title, md: this.#md }),
      delayMs: 1200,
      onSaved: () => this.#published.publish(),
    });
    this.#published = new Published(() => this.#takeSnapshot());
    this.getSnapshot = this.#published.get;
    this.subscribe = this.#published.subscribe;
  }

  /** Changes the story. A change that gives back the same story is no change. */
  update(change: (story: Story) => Story): void {
    const { current } = this.#history;
    const { data } = change(new Story(current));
    if (data === current) return;
    this.#history.record(new Story(data).threads.settle().data);
    this.#show();
  }

  undo(): void {
    this.#history.undo();
    this.#show();
  }

  redo(): void {
    this.#history.redo();
    this.#show();
  }

  setTitle(title: string): void {
    this.#autosaver.noteRenamed();
    this.update((story) => story.with({ title }));
  }

  /** Opens a story file. Returns false if it uses the old act structure. */
  importFile(fileName: string, md: string): boolean {
    const story = openStory(md);
    if (!story) return false;
    const title = story.title || fileName.replace(/\.md$/i, "");
    this.#replace({ ...story, title }, null);
    this.markExported(fileName);
    return true;
  }

  /** The file to save, with a name made from the title. */
  exportFile(): { name: string; md: string } {
    return { name: fileNameFor(this.#history.current.title), md: this.#md };
  }

  markExported(fileName: string): void {
    this.#file.match(this.#md, fileName);
    this.#published.publish();
  }

  startOver(firstScenes: (chapterId: string) => Card[]): void {
    this.#replace(newStory(firstScenes), null);
    this.#file.match(this.#md, null);
    this.#published.publish();
  }

  /** Opens an autosaved copy. Returns false if it uses the old act structure. */
  restore(copy: Autosave): boolean {
    const story = openStory(copy.md);
    if (!story) return false;
    this.#file.match(this.#startMd, this.#file.name);
    this.#recoverable = [];
    this.#replace({ ...story, title: story.title || copy.title }, copy.key);
    return true;
  }

  dismissRecoverable(): void {
    this.#recoverable = [];
    this.#published.publish();
  }

  setAutosaveMode(mode: AutosaveMode): void {
    this.#autosaver.setMode(mode);
    this.#published.publish();
  }

  deleteAutosaves(): void {
    this.#autosaver.deleteCopies();
    this.dismissRecoverable();
  }

  flushAutosave(): void {
    this.#autosaver.flush();
  }

  /** True when leaving the page would lose work. */
  wouldLoseWork(): boolean {
    return this.#file.differsFrom(this.#md) && !this.#autosaver.isSafeToClose;
  }

  #replace(story: StoryState, autosaveKey: string | null): void {
    this.#autosaver.startCopy(autosaveKey);
    this.update(() => new Story(story));
  }

  #show(): void {
    const md = cardsToMarkdown(this.#history.current);
    if (md !== this.#md) {
      this.#md = md;
      this.#autosaver.schedule();
    }
    this.#published.publish();
  }

  #takeSnapshot(): ProjectSnapshot {
    return {
      story: this.#history.current,
      canUndo: this.#history.canUndo,
      canRedo: this.#history.canRedo,
      dirty: this.#file.differsFrom(this.#md),
      fileName: this.#file.name,
      autosave: this.#autosaver.status,
      recoverable: this.#md === this.#startMd ? this.#recoverable : [],
    };
  }
}
