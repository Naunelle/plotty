/** A note attached to a passage of a scene's text. */
export interface Critique {
  id: string;
  text: string;
  /** Name of the linked thread, or "". */
  thread: string;
  quote: string;
}

export interface Sticker {
  k: string;
  l?: string;
}

export interface StickerType {
  k: string;
  n: string;
  g: string;
  c: string;
  bg: string;
}

/**
 * Something attached to a card. `type` decides which fields are used:
 * - "TagLink": tagId, anchor, comment, extra
 * - "Thread": role, note (the thread's name), intensity, comment, viaNote
 * - anything else is a label: char, direction, note
 */
export interface CardTag {
  id: string;
  type: string;
  tagId?: string;
  anchor?: string;
  comment?: string;
  extra?: string[];
  role?: string;
  note?: string;
  intensity?: number;
  viaNote?: boolean;
  char?: string;
  direction?: string;
}

/** A scene. `act` is null while the scene is unplaced. */
export interface Card {
  id: string;
  act: number | null;
  gapIndex: number | null;
  chapterId: string | null;
  title: string;
  text: string;
  notes: string;
  tags: CardTag[];
  placeholder: string;
  customColor: string | null;
  major: boolean;
  draft?: string;
  words?: number | null;
  wordTarget?: number | null;
  stickers?: Sticker[];
  trackAngle?: number | null;
  critique?: Critique[];
}

export interface Chapter {
  id: string;
  title: string;
}

export interface Part {
  id: string;
  name: string;
  chapterIds: string[];
}

/** An entry in the tag library. */
export interface TagData {
  id: string;
  name: string;
  type: string;
  colour: string;
  aliases: string[];
  extra: string[];
}

/** A word that is deliberately not treated as one tag. */
export interface TagRef {
  text: string;
  mode: string;
  candidateTagIds: string[];
}

interface TagResolution {
  sceneId: string;
  ref: string;
  tagId: string;
}

export interface IdeaData {
  id: string;
  type: string;
  x: number;
  y: number;
  status: string;
  text: string;
  note: string;
  ink: string;
  colour: string;
  extra: string[];
}

export interface IdeaType {
  name: string;
  c: string;
  i: string;
}

/** One pen stroke: kind, colour index, width and points. */
export interface InkStroke {
  k: string;
  c: number;
  w: number;
  p: [number, number][];
}

/** Everything in one story. Optional fields are absent in a new story. */
export interface StoryState {
  cards: Card[];
  chapters: Chapter[];
  characters: string[];
  themes: string[];
  threads: string[];
  tagTypes?: string[];
  tagLib?: TagData[];
  tagRefs?: TagRef[];
  tagRes?: TagResolution[];
  threadNotes?: Record<string, string>;
  threadColors?: Record<string, string>;
  threadLanes?: Record<string, number>;
  threadResolved?: Record<string, boolean>;
  chapterColors?: Record<string, string>;
  chapterNotes?: Record<string, string>;
  bookNotes?: string;
  circleStages?: string[];
  circleStagesHidden?: boolean;
  dichotomy?: string[];
  dichotomyHidden?: boolean;
  dichotomyMidHidden?: boolean;
  wordGoal?: number | null;
  title?: string;
  parts?: Part[];
  partNotes?: Record<string, string>;
  ideas?: IdeaData[];
}

/** A story read from a file has every field. */
export type ParsedStory = Required<StoryState>;

/** "all" or nothing means the whole book. */
export type ChapterScope = string | string[] | null | undefined;

/** A place in the list of scenes: next to another scene, or else at the end. */
export interface Spot {
  beforeId?: string;
  afterId?: string;
}

export interface DropSpec extends Spot {
  act: number | null;
  chapterId?: string | null;
}

/** The colours of a scene's card. */
export interface CardColours {
  fill: string;
  edge: string;
}

export interface ScanResult {
  matches: { tagId: string; form: string; count: number }[];
  ambiguous: {
    kind: "ref" | "shared";
    text: string;
    count: number;
    mode: string;
    candidateTagIds: string[];
  }[];
}

export interface ProjectScan {
  perScene: Record<string, ScanResult>;
  tags: Record<
    string,
    { forms: Record<string, number>; total: number; scenes: string[]; untaggedScenes: string[] }
  >;
}

export interface WordStats {
  total: number;
  goal: number | null;
  remaining: number;
  unwrittenCount: number;
  autoCount: number;
  autoEach: number;
  writtenCount: number;
  targetOf: (card: Card) => number | null;
}

/** A run of chapters that belong to the same part, or to none. */
export interface Band {
  key: string;
  partId: string | null;
  name: string | null;
  chs: string[];
}

export type BandDrag = { t: "ch"; id: string } | { t: "part" | "unpart"; key: string };

export type BandTarget =
  | { t: "card"; id: string }
  | { t: "band"; key: string }
  | { t: "new" }
  | { t: "none" };

export interface DraftSection {
  title: string;
  html: string;
  words: number;
}

export interface SectionMatch {
  /** A card id, "new" or "skip". */
  target: string;
  status: string;
}

export type StoreKind = "local" | "session";

export interface Autosave {
  key: string;
  kind: StoreKind;
  md: string;
  title: string;
  savedAt: number;
}

export interface TabPrefs {
  order: string[];
  hidden: string[];
  start: string;
}
