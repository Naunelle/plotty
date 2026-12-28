/* Every section of a story file, in the order they are written. */
import { draftToText } from "../../model/drafts.ts";
import { CIRCLE_STAGES, DICHOTOMY_DEFAULT } from "../../model/structure.ts";
import { TAG_REF_MODES } from "../../model/tags.ts";
import type { StoryState } from "../../model/types.ts";
import { parseWords } from "../../model/words.ts";
import { readCards, writeCard } from "./cardFields.ts";
import {
  FORMAT_VERSION,
  decode,
  encode,
  esc,
  escField,
  escapingOf,
  splitFields,
} from "./escaping.ts";
import { LinesSection, type Draft, type Section } from "./section.ts";

type NameList = "characters" | "themes" | "threads" | "tagTypes";
type LabelList = "circleStages" | "dichotomy";
type Flag = "circleStagesHidden" | "dichotomyHidden" | "dichotomyMidHidden";

const names = (name: string, key: NameList): Section =>
  new LinesSection(name, {
    write: (s) => (s[key] || []).map(esc),
    read: (v, { story, escaping }) => story[key].push(escaping.plain(v.trim())),
  });

/** Eight labels. Any other number means the standard ones. */
const labels = (name: string, key: LabelList, standard: string[]): Section =>
  new LinesSection(name, {
    write: (s) => (s[key]?.length === standard.length ? s[key] : standard).map(esc),
    read: (v, { story, escaping }) => story[key].push(escaping.text(v.trim())),
  });

const flag = (name: string, key: Flag, get: (s: StoryState) => boolean | undefined): Section =>
  new LinesSection(name, {
    write: (s) => [String(!!get(s))],
    read(v, { story }) {
      story[key] = v.trim() === "true";
    },
  });

/** Values kept by thread name. */
const byThread = <T>(
  name: string,
  values: (s: StoryState) => Record<string, T> | undefined,
  isKept: (value: T | undefined) => boolean,
  write: (value: T) => string,
  read: (value: string, thread: string, draft: Draft) => void,
): Section =>
  new LinesSection(name, {
    write: (s) =>
      s.threads
        .filter((t) => isKept(values(s)?.[t]))
        .map((t) => `${escField(t)} | ${write((values(s) || {})[t])}`),
    read(v, draft) {
      const [thread, value = ""] = splitFields(v);
      if (value) read(value, draft.escaping.text(thread), draft);
    },
  });

/** Notes kept by the id of a chapter or part. Notes without text are left out. */
const notesById = (
  name: string,
  key: "chapterNotes" | "partNotes",
  owners: (s: StoryState) => { id: string }[] | undefined,
): Section =>
  new LinesSection(name, {
    write: (s) =>
      (owners(s) || [])
        .filter(({ id }) => draftToText(s[key]?.[id]).trim())
        .map(({ id }) => `${id} | ${esc(s[key]?.[id])}`),
    line: /^-\s+([^|]+?\s*\|\s?.*)$/,
    read(v, { story, escaping }) {
      const m = v.match(/^([^|]+?)\s*\|\s?(.*)$/);
      if (m) story[key][m[1].trim()] = escaping.text(m[2]);
    },
  });

const isHexColour = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);
const listOf = (v: string | undefined) => (v || "").split(",").filter(Boolean);
const IDEA_STATUSES = ["board", "parked", "used"];

const formatVersion = new LinesSection("FormatVersion", {
  write: () => [String(FORMAT_VERSION)],
  read(v, draft) {
    if (/^\d+\s*$/.test(v)) draft.escaping = escapingOf(parseInt(v, 10));
  },
});

const title = new LinesSection("Title", {
  write: (s) => [esc(s.title)],
  read(v, { story, escaping }) {
    story.title = escaping.text(v.trim());
  },
});

const chapters = new LinesSection("Chapters", {
  write: (s) => (s.chapters || []).map((ch) => `${ch.id} | ${escField(ch.title)}`),
  read(v, { story, escaping }) {
    const [id, name] = splitFields(v);
    story.chapters.push({ id, title: escaping.text(name || id) });
  },
});

const chapterColors = new LinesSection("ChapterColors", {
  write: (s) =>
    (s.chapters || [])
      .filter((ch) => s.chapterColors?.[ch.id])
      .map((ch) => `${ch.id} | ${s.chapterColors?.[ch.id]}`),
  read(v, { story }) {
    const [id, colour = ""] = splitFields(v);
    if (id && isHexColour(colour)) story.chapterColors[id] = colour;
  },
});

const threadNotes = new LinesSection("ThreadNotes", {
  write: (s) => s.threads.map((t) => `${escField(t)} | ${esc(s.threadNotes?.[t])}`),
  read(v, { story, escaping }) {
    const [thread, ...note] = v.split("|");
    story.threadNotes[escaping.text(thread.trim())] = escaping.text(note.join("|").trim());
  },
});

const threadResolved = new LinesSection("ThreadResolved", {
  write: (s) => s.threads.filter((t) => s.threadResolved?.[t]).map(esc),
  read(v, { story, escaping }) {
    story.threadResolved[escaping.text(v.trim())] = true;
  },
});

const tagLibrary = new LinesSection("Tags", {
  empty: null,
  write: (s) =>
    (s.tagLib || []).map((t) =>
      [
        t.id,
        encode(t.name),
        encode(t.type),
        t.colour || "",
        (t.aliases || []).map(encode).join(","),
        ...(t.extra || []),
      ].join(" | "),
    ),
  read(v, { story }) {
    const [id, name, type, colour, aliases, ...extra] = splitFields(v);
    if (id)
      story.tagLib.push({
        id,
        name: decode(name),
        type: decode(type),
        colour: colour || "",
        aliases: listOf(aliases).map(decode),
        extra,
      });
  },
});

const tagRefs = new LinesSection("TagRefs", {
  empty: null,
  write: (s) =>
    (s.tagRefs || []).map((r) =>
      [encode(r.text), r.mode, (r.candidateTagIds || []).join(",")].join(" | "),
    ),
  read(v, { story }) {
    const [text, mode, candidates] = splitFields(v);
    if (text)
      story.tagRefs.push({
        text: decode(text),
        mode: TAG_REF_MODES.includes(mode) ? mode : "ignore",
        candidateTagIds: listOf(candidates),
      });
  },
});

const tagResolutions = new LinesSection("TagResolutions", {
  empty: null,
  write: (s) => (s.tagRes || []).map((x) => [x.sceneId, encode(x.ref), x.tagId || ""].join(" | ")),
  read(v, { story }) {
    const [sceneId, ref, tagId] = splitFields(v);
    if (sceneId) story.tagRes.push({ sceneId, ref: decode(ref), tagId: tagId || "" });
  },
});

const wordGoal = new LinesSection("WordGoal", {
  write: (s) => [String(s.wordGoal || "")],
  read(v, { story }) {
    story.wordGoal = parseWords(v);
  },
});

const bookNotes = new LinesSection("BookNotes", {
  // Notes may begin with spaces.
  line: /^-\s?(.*)$/,
  write: (s) => [esc(s.bookNotes)],
  read(v, { story, escaping }) {
    story.bookNotes = escaping.text(v);
  },
});

const parts = new LinesSection("Parts", {
  line: /^-\s+([^|]+?\s*\|\s*.*\|\s*[^|]*)$/,
  write: (s) =>
    (s.parts || [])
      .filter((p) => p.chapterIds?.length)
      .map((p) => `${p.id} | ${escField(p.name)} | ${p.chapterIds.join(",")}`),
  read(v, { story, escaping }) {
    const m = v.match(/^([^|]+?)\s*\|\s*(.*)\|\s*([^|]*)$/);
    if (m)
      story.parts.push({
        id: m[1].trim(),
        name: escaping.text(m[2].trim()),
        chapterIds: listOf(m[3])
          .map((id) => id.trim())
          .filter(Boolean),
      });
  },
});

const ideas = new LinesSection("Ideas", {
  empty: null,
  write: (s) =>
    (s.ideas || []).map((q) =>
      [
        q.id,
        q.type || "",
        Math.round(q.x || 0),
        Math.round(q.y || 0),
        q.status || "board",
        encode(q.text),
        encode(q.note),
        q.ink || "",
        ...(q.colour || q.extra?.length ? [q.colour || "", ...(q.extra || [])] : []),
      ].join(" | "),
    ),
  read(v, { story }) {
    // Only " | " separates here, and later fields keep their spaces.
    const [id, type, x, y, status, text, note, ink, colour, ...extra] = v.split(" | ");
    if (!id.trim()) return;
    story.ideas.push({
      id: id.trim(),
      type: (type || "").trim(),
      x: parseInt(x, 10) || 0,
      y: parseInt(y, 10) || 0,
      status: IDEA_STATUSES.includes((status || "").trim()) ? status.trim() : "board",
      text: decode(text),
      note: decode(note),
      ink: (ink || "").trim(),
      colour: isHexColour((colour || "").trim()) ? colour.trim() : "",
      extra,
    });
  },
});

const cards: Section = {
  name: "Cards",
  write: (s) => "\n" + s.cards.map(writeCard).join(""),
  read(lines, { story, escaping }) {
    story.cards.push(...readCards(lines, escaping));
  },
};

export const SECTIONS: Section[] = [
  formatVersion,
  title,
  chapters,
  chapterColors,
  names("Characters", "characters"),
  names("Themes", "themes"),
  names("Threads", "threads"),
  threadNotes,
  byThread(
    "ThreadColors",
    (s) => s.threadColors,
    Boolean,
    (colour) => colour,
    (colour, thread, { story }) => {
      story.threadColors[thread] = colour;
    },
  ),
  threadResolved,
  byThread(
    "ThreadLanes",
    (s) => s.threadLanes,
    (lane) => lane !== undefined,
    String,
    (lane, thread, { story }) => {
      story.threadLanes[thread] = parseInt(lane, 10);
    },
  ),
  names("TagTypes", "tagTypes"),
  tagLibrary,
  tagRefs,
  tagResolutions,
  labels("CircleStages", "circleStages", CIRCLE_STAGES),
  flag("CircleStagesHidden", "circleStagesHidden", (s) => s.circleStagesHidden),
  labels("Dichotomy", "dichotomy", DICHOTOMY_DEFAULT),
  flag("DichotomyHidden", "dichotomyHidden", (s) => s.dichotomyHidden),
  // Files from before this setting follow the one above.
  flag(
    "DichotomyMiddleHidden",
    "dichotomyMidHidden",
    (s) => s.dichotomyMidHidden ?? s.dichotomyHidden,
  ),
  wordGoal,
  notesById("ChapterNotes", "chapterNotes", (s) => s.chapters),
  bookNotes,
  parts,
  notesById("PartNotes", "partNotes", (s) => s.parts),
  ideas,
  cards,
];
