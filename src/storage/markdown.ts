/* The Markdown save format. */
import type {
  CardTag,
  Card,
  Chapter,
  Part,
  Tag,
  TagRef,
  TagResolution,
  Idea,
  StoryState,
  ParsedStory,
} from "../model/types.ts";
import { GENERIC_PLACEHOLDER } from "../model/cards.ts";
import { draftToText, draftWords } from "../model/drafts.ts";
import { uid } from "../model/id.ts";
import { stickersFromMd, stickersOf, stickersToMd } from "../model/stickers.ts";
import { CIRCLE_STAGES, DICHOTOMY_DEFAULT } from "../model/structure.ts";
import { TAG_REF_MODES } from "../model/tags.ts";
import { parseWords } from "../model/words.ts";
import { isRecord, parseJson, textOf } from "./json.ts";

/**
 * Files say which version wrote them. Version 2 escapes backslashes, line breaks
 * and "|" so that every name survives. Files without a version predate that and
 * are read by the original rules, where only "\\n" is special.
 */
const FORMAT_VERSION = 2;

const ESCAPES: Record<string, string> = {
  "\\": "\\\\",
  "\n": "\\n",
  "\r": "\\r",
  "\u2028": "\\L",
  "\u2029": "\\P",
  "|": "\\p",
};
const UNESCAPES: Record<string, string> = Object.fromEntries(
  Object.entries(ESCAPES).map(([raw, escaped]) => [escaped, raw]),
);

/** Escapes a value that has a line to itself. */
function esc(s: string | null | undefined): string {
  return (s || "").replace(/[\\\n\r\u2028\u2029]/g, (c) => ESCAPES[c]);
}

/** Escapes a value that shares its line with others, separated by "|". */
function escField(s: string | null | undefined): string {
  return esc(s).replace(/\|/g, ESCAPES["|"]);
}

function unescV1(s: string | null | undefined): string {
  return (s || "").replace(/\\n/g, "\n");
}

function unescV2(s: string | null | undefined): string {
  return (s || "").replace(/\\[\\nrLPp]/g, (c) => UNESCAPES[c]);
}

export function cardsToMarkdown(state: StoryState): string {
  const {
    cards,
    characters,
    themes,
    threads,
    chapters,
    chapterColors,
    tagTypes,
    threadNotes,
    threadColors,
    threadLanes,
    threadResolved,
    circleStages,
    circleStagesHidden,
    dichotomy,
    dichotomyHidden,
    dichotomyMidHidden,
    wordGoal,
    title,
    chapterNotes,
    bookNotes,
    parts,
    partNotes,
    ideas,
  } = state;
  let md = "# STORY PLOT DATA\n\n## FormatVersion\n- " + FORMAT_VERSION + "\n\n";
  const { tagLib, tagRefs, tagRes } = state;
  md += "## Title\n- " + esc(title || "") + "\n\n";
  md +=
    "## Chapters\n" +
    (chapters || []).map((ch) => `- ${ch.id} | ${escField(ch.title)}`).join("\n") +
    "\n\n";
  md +=
    "## ChapterColors\n" +
    (chapters || [])
      .filter((ch) => chapterColors && chapterColors[ch.id])
      .map((ch) => `- ${ch.id} | ${(chapterColors || {})[ch.id]}`)
      .join("\n") +
    "\n\n";
  md += "## Characters\n" + characters.map((c) => `- ${esc(c)}`).join("\n") + "\n\n";
  md += "## Themes\n" + themes.map((c) => `- ${esc(c)}`).join("\n") + "\n\n";
  md += "## Threads\n" + threads.map((c) => `- ${esc(c)}`).join("\n") + "\n\n";
  md +=
    "## ThreadNotes\n" +
    threads
      .map((t) => `- ${escField(t)} | ${esc((threadNotes && threadNotes[t]) || "")}`)
      .join("\n") +
    "\n\n";
  md +=
    "## ThreadColors\n" +
    threads
      .filter((t) => threadColors && threadColors[t])
      .map((t) => `- ${escField(t)} | ${(threadColors || {})[t]}`)
      .join("\n") +
    "\n\n";
  md +=
    "## ThreadResolved\n" +
    threads
      .filter((t) => threadResolved && threadResolved[t])
      .map((t) => `- ${esc(t)}`)
      .join("\n") +
    "\n\n";
  md +=
    "## ThreadLanes\n" +
    threads
      .filter((t) => threadLanes && threadLanes[t] !== undefined)
      .map((t) => `- ${escField(t)} | ${(threadLanes || {})[t]}`)
      .join("\n") +
    "\n\n";
  md += "## TagTypes\n" + (tagTypes || []).map((c) => `- ${esc(c)}`).join("\n") + "\n\n";
  const encT = (v: string | null | undefined) => encodeURIComponent(v || "");
  if (tagLib && tagLib.length)
    md +=
      "## Tags\n" +
      tagLib
        .map((t) =>
          [
            "- " + t.id,
            encT(t.name),
            encT(t.type),
            t.colour || "",
            (t.aliases || []).map(encT).join(","),
            ...(t.extra || []),
          ].join(" | "),
        )
        .join("\n") +
      "\n\n";
  if (tagRefs && tagRefs.length)
    md +=
      "## TagRefs\n" +
      tagRefs
        .map((r) => ["- " + encT(r.text), r.mode, (r.candidateTagIds || []).join(",")].join(" | "))
        .join("\n") +
      "\n\n";
  if (tagRes && tagRes.length)
    md +=
      "## TagResolutions\n" +
      tagRes.map((x) => ["- " + x.sceneId, encT(x.ref), x.tagId || ""].join(" | ")).join("\n") +
      "\n\n";
  md +=
    "## CircleStages\n" +
    (circleStages && circleStages.length === 8 ? circleStages : CIRCLE_STAGES)
      .map((c) => `- ${esc(c)}`)
      .join("\n") +
    "\n\n";
  md += "## CircleStagesHidden\n- " + !!circleStagesHidden + "\n\n";
  md +=
    "## Dichotomy\n" +
    (dichotomy && dichotomy.length === 8 ? dichotomy : DICHOTOMY_DEFAULT)
      .map((c) => `- ${esc(c)}`)
      .join("\n") +
    "\n\n";
  md += "## DichotomyHidden\n- " + !!dichotomyHidden + "\n\n";
  md +=
    "## DichotomyMiddleHidden\n- " +
    (dichotomyMidHidden === undefined ? !!dichotomyHidden : !!dichotomyMidHidden) +
    "\n\n";
  md += "## WordGoal\n- " + (wordGoal || "") + "\n\n";
  md +=
    "## ChapterNotes\n" +
    (chapters || [])
      .filter((ch) => draftToText((chapterNotes || {})[ch.id] || "").trim())
      .map((ch) => `- ${ch.id} | ${esc((chapterNotes || {})[ch.id])}`)
      .join("\n") +
    "\n\n";
  md += "## BookNotes\n- " + esc(bookNotes || "") + "\n\n";
  md +=
    "## Parts\n" +
    (parts || [])
      .filter((p) => p.chapterIds && p.chapterIds.length)
      .map((p) => `- ${p.id} | ${escField(p.name)} | ${p.chapterIds.join(",")}`)
      .join("\n") +
    "\n\n";
  md +=
    "## PartNotes\n" +
    (parts || [])
      .filter((p) => draftToText((partNotes || {})[p.id] || "").trim())
      .map((p) => `- ${p.id} | ${esc((partNotes || {})[p.id])}`)
      .join("\n") +
    "\n\n";
  if (ideas && ideas.length)
    md +=
      "## Ideas\n" +
      ideas
        .map((q) =>
          [
            "- " + q.id,
            q.type || "",
            Math.round(q.x || 0),
            Math.round(q.y || 0),
            q.status || "board",
            encT(q.text),
            encT(q.note),
            q.ink || "",
            ...(q.colour || (q.extra || []).length ? [q.colour || "", ...(q.extra || [])] : []),
          ].join(" | "),
        )
        .join("\n") +
      "\n\n";
  md += "## Cards\n\n";
  cards.forEach((card) => {
    md += `### ${esc(card.title)}
`;
    md += `- id: ${card.id}
`;
    md += `- chapterId: ${card.chapterId || ""}
`;
    md += `- act: ${card.act === null || card.act === undefined ? "" : card.act}
`;
    md += `- gapIndex: ${card.gapIndex === null || card.gapIndex === undefined ? "" : card.gapIndex}
`;
    md += `- major: ${!!card.major}
`;
    md += `- color: ${card.customColor || ""}
`;
    md += `- words: ${card.words ?? ""}
`;
    md += `- wordTarget: ${card.wordTarget ?? ""}
`;
    if (stickersOf(card).length)
      md += `- stickers: ${stickersToMd(stickersOf(card))}
`;
    md += `- trackAngle: ${card.trackAngle ?? ""}
`;
    md += `- placeholder: ${esc(card.placeholder || "")}
`;
    md += `- text: ${esc(card.text)}
`;
    md += `- notes: ${esc(card.notes)}
`;
    if (card.draft)
      md += `- draft: ${esc(card.draft)}
`;
    if (card.critique && card.critique.length) {
      md += `- critique:
`;
      card.critique.forEach((n) => {
        md += `  - ${JSON.stringify(n)}
`;
      });
    }
    md += `- tags:
`;
    (card.tags || []).forEach((t) => {
      if (t.type === "TagLink") {
        md += `  - ${["TagLink", t.tagId, encodeURIComponent(t.anchor || ""), encodeURIComponent(t.comment || ""), ...(t.extra || [])].join(" | ")}
`;
      } else if (t.type === "Thread") {
        md += `  - Thread | ${t.role} | ${escField(t.note)} | ${t.intensity || ""}${t.comment || t.viaNote ? " | " + encodeURIComponent(t.comment || "") : ""}${t.viaNote ? " | viaNote" : ""}
`;
      } else {
        md += `  - ${escField(t.type)} | ${escField(t.char || "")} | ${t.direction || "up"} | ${escField(t.note || "")}
`;
      }
    });
    md += "\n---\n\n";
  });
  return md;
}

export function hasOldActs(md: string): boolean {
  return /^- act: *[2-9]/m.test(md) || /^- legacyAct:/m.test(md);
}

export function markdownToCards(md: string): ParsedStory {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  let version = 1;
  const unesc = (v: string | null | undefined) => (version >= 2 ? unescV2(v) : unescV1(v));
  // Version 1 stored these values with no escaping at all.
  const plain = (v: string) => (version >= 2 ? unescV2(v) : v);
  const characters: string[] = [],
    themes: string[] = [],
    threads: string[] = [],
    chapters: Chapter[] = [],
    tagTypes: string[] = [],
    circleStages: string[] = [];
  const tagLib: Tag[] = [],
    tagRefs: TagRef[] = [],
    tagRes: TagResolution[] = [];
  const decT = (v: string | undefined) => {
    try {
      return decodeURIComponent(v || "");
    } catch {
      return v || "";
    }
  };
  const threadNotes: Record<string, string> = {};
  const threadColors: Record<string, string> = {};
  const threadLanes: Record<string, number> = {};
  const threadResolved: Record<string, boolean> = {};
  const chapterColors: Record<string, string> = {};
  let circleStagesHidden = false;
  const dichotomy: string[] = [];
  let dichotomyHidden = false;
  let dichotomyMidHidden = false;
  let dichMidSeen = false;
  let wordGoal: number | null = null;
  const chapterNotes: Record<string, string> = {};
  const parts: Part[] = [];
  const partNotes: Record<string, string> = {};
  const ideas: Idea[] = [];
  let bookNotes = "";
  let title = "";
  const cards: Card[] = [];
  let section: string | null = null;
  let current: Card | null = null;
  let listMode: string | null = null;
  const pushCurrent = () => {
    if (current) cards.push(current);
    current = null;
  };
  for (const line of lines) {
    const h2 = line.match(/^##\s+(.*)$/);
    const h3 = line.match(/^###\s+(.*)$/);
    if (h2) {
      pushCurrent();
      const name = h2[1].trim().toLowerCase();
      if (name === "formatversion") section = "formatVersion";
      else if (name === "title") section = "title";
      else if (name === "chapters") section = "chapters";
      else if (name === "characters") section = "characters";
      else if (name === "themes") section = "themes";
      else if (name === "threads") section = "threads";
      else if (name === "threadnotes") section = "threadNotes";
      else if (name === "threadcolors") section = "threadColors";
      else if (name === "chaptercolors") section = "chapterColors";
      else if (name === "threadlanes") section = "threadLanes";
      else if (name === "threadresolved") section = "threadResolved";
      else if (name === "tagtypes") section = "tagTypes";
      else if (name === "tags") section = "tagLib";
      else if (name === "tagrefs") section = "tagRefs";
      else if (name === "tagresolutions") section = "tagRes";
      else if (name === "circlestages") section = "circleStages";
      else if (name === "circlestageshidden") section = "circleStagesHidden";
      else if (name === "dichotomy") section = "dichotomy";
      else if (name === "dichotomyhidden") section = "dichotomyHidden";
      else if (name === "dichotomymiddlehidden") section = "dichotomyMidHidden";
      else if (name === "wordgoal") section = "wordGoal";
      else if (name === "chapternotes") section = "chapterNotes";
      else if (name === "booknotes") section = "bookNotes";
      else if (name === "parts") section = "parts";
      else if (name === "partnotes") section = "partNotes";
      else if (name === "ideas") section = "ideas";
      else if (name === "cards") section = "cards";
      else section = null;
      listMode = null;
      continue;
    }
    if (h3 && section === "cards") {
      pushCurrent();
      current = {
        id: uid(),
        act: null,
        gapIndex: null,
        chapterId: null,
        title: unesc(h3[1].trim()),
        text: "",
        notes: "",
        tags: [],
        placeholder: GENERIC_PLACEHOLDER,
        customColor: null,
        major: false,
      };
      listMode = null;
      continue;
    }
    if (section === "chapters") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        const parts2 = m[1].split("|").map((s) => s.trim());
        chapters.push({ id: parts2[0], title: unesc(parts2[1] || parts2[0]) });
      }
      continue;
    }
    if (section === "cards" && current) {
      let m: RegExpMatchArray | null;
      if ((m = line.match(/^- id:\s*(.*)$/))) {
        if (m[1].trim()) current.id = m[1].trim();
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- chapterId:\s*(.*)$/))) {
        current.chapterId = m[1].trim() || null;
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- act:\s*(.*)$/))) {
        const v = m[1].trim();
        current.act = v ? parseInt(v, 10) : null;
        listMode = null;
        continue;
      }
      if (line.match(/^- legacyAct:/)) {
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- gapIndex:\s*(.*)$/))) {
        const v = m[1].trim();
        current.gapIndex = v ? parseInt(v, 10) : null;
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- major:\s*(.*)$/))) {
        current.major = m[1].trim() === "true";
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- words:\s*(.*)$/))) {
        current.words = parseWords(m[1]);
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- wordTarget:\s*(.*)$/))) {
        current.wordTarget = parseWords(m[1]);
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- stickers:\s*(.*)$/))) {
        current.stickers = stickersFromMd(m[1]);
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- trackAngle:\s*(.*)$/))) {
        const v = parseFloat(m[1]);
        current.trackAngle = Number.isFinite(v) ? v : null;
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- color:\s*(.*)$/))) {
        current.customColor = m[1].trim() || null;
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- placeholder:\s*(.*)$/))) {
        current.placeholder = unesc(m[1]) || GENERIC_PLACEHOLDER;
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- text:\s*(.*)$/))) {
        current.text = unesc(m[1]);
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- notes:\s*(.*)$/))) {
        current.notes = unesc(m[1]);
        listMode = null;
        continue;
      }
      if ((m = line.match(/^- draft:\s*(.*)$/))) {
        current.draft = unesc(m[1]);
        listMode = null;
        continue;
      }
      if (line.match(/^- critique:\s*$/)) {
        listMode = "critique";
        current.critique = [];
        continue;
      }
      if (listMode === "critique" && (m = line.match(/^\s{2}-\s*(\{.*\})\s*$/))) {
        try {
          const n = parseJson(m[1]);
          if (isRecord(n) && n.id)
            (current.critique ||= []).push({
              id: textOf(n.id),
              text: textOf(n.text),
              thread: textOf(n.thread),
              quote: textOf(n.quote),
            });
        } catch {}
        continue;
      }
      if (line.match(/^- tags:\s*$/)) {
        listMode = "tags";
        continue;
      }
      if (line.match(/^- values:\s*$/)) {
        listMode = "skip";
        continue;
      }
      if (listMode === "tags" && (m = line.match(/^\s{2}-\s*(.*)$/))) {
        const parts2 = m[1].split("|").map((s) => s.trim());
        if (parts2[0] === "TagLink") {
          const tl: CardTag = { id: uid(), type: "TagLink", tagId: parts2[1] || "" };
          if (parts2[2]) tl.anchor = decT(parts2[2]);
          if (parts2[3]) tl.comment = decT(parts2[3]);
          if (parts2.length > 4) tl.extra = parts2.slice(4);
          current.tags.push(tl);
        } else if (parts2[0] === "Thread") {
          const tag: CardTag = {
            id: uid(),
            type: "Thread",
            role: parts2[1],
            note: unesc(parts2[2] || ""),
          };
          const inten = Math.round(parseFloat(parts2[3]) * 2) / 2;
          if (inten >= 1 && inten <= 5) tag.intensity = inten;
          if (parts2[4]) {
            try {
              tag.comment = decodeURIComponent(parts2[4]);
            } catch {}
          }
          if (parts2[5] === "viaNote") tag.viaNote = true;
          current.tags.push(tag);
        } else {
          current.tags.push({
            id: uid(),
            type: plain(parts2[0]),
            char: unesc(parts2[1] || ""),
            direction: parts2[2] || "up",
            note: unesc(parts2[3] || ""),
          });
        }
        continue;
      }
      if (line.trim() === "---") {
        pushCurrent();
        listMode = null;
        continue;
      }
      continue;
    }
    if (section === "threadNotes") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        const parts2 = m[1].split("|");
        const name = unesc(parts2[0].trim());
        const note = unesc((parts2.slice(1).join("|") || "").trim());
        threadNotes[name] = note;
      }
      continue;
    }
    if (section === "chapterColors") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        const parts2 = m[1].split("|").map((x) => x.trim());
        if (parts2[0] && /^#[0-9a-fA-F]{6}$/.test(parts2[1] || ""))
          chapterColors[parts2[0]] = parts2[1];
      }
      continue;
    }
    if (section === "threadColors") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        const parts2 = m[1].split("|").map((s) => s.trim());
        if (parts2[1]) threadColors[unesc(parts2[0])] = parts2[1];
      }
      continue;
    }
    if (section === "threadResolved") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) threadResolved[unesc(m[1].trim())] = true;
      continue;
    }
    if (section === "threadLanes") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        const parts2 = m[1].split("|").map((s) => s.trim());
        if (parts2[1] !== undefined && parts2[1] !== "")
          threadLanes[unesc(parts2[0])] = parseInt(parts2[1], 10);
      }
      continue;
    }
    if (section === "formatVersion") {
      const m = line.match(/^-\s+(\d+)\s*$/);
      if (m) version = parseInt(m[1], 10);
      continue;
    }
    if (section === "title") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) title = unesc(m[1].trim());
      continue;
    }
    if (section === "chapterNotes") {
      const m = line.match(/^-\s+([^|]+?)\s*\|\s?(.*)$/);
      if (m) chapterNotes[m[1].trim()] = unesc(m[2]);
      continue;
    }
    if (section === "parts") {
      const m = line.match(/^-\s+([^|]+?)\s*\|\s*(.*)\|\s*([^|]*)$/);
      if (m)
        parts.push({
          id: m[1].trim(),
          name: unesc(m[2].trim()),
          chapterIds: m[3]
            .split(",")
            .map((x) => x.trim())
            .filter(Boolean),
        });
      continue;
    }
    if (section === "ideas") {
      const m = line.match(/^-\s+(.*)$/);
      if (m) {
        const f = m[1].split(" | ");
        if (f[0].trim())
          ideas.push({
            id: f[0].trim(),
            type: (f[1] || "").trim(),
            x: parseInt(f[2], 10) || 0,
            y: parseInt(f[3], 10) || 0,
            status: ["board", "parked", "used"].includes((f[4] || "").trim())
              ? f[4].trim()
              : "board",
            text: decT(f[5]),
            note: decT(f[6]),
            ink: (f[7] || "").trim(),
            colour: /^#[0-9a-fA-F]{6}$/.test((f[8] || "").trim()) ? f[8].trim() : "",
            extra: f.slice(9),
          });
      }
      continue;
    }
    if (section === "partNotes") {
      const m = line.match(/^-\s+([^|]+?)\s*\|\s?(.*)$/);
      if (m) partNotes[m[1].trim()] = unesc(m[2]);
      continue;
    }
    if (section === "bookNotes") {
      const m = line.match(/^-\s?(.*)$/);
      if (m && m[1].trim()) bookNotes = unesc(m[1]);
      continue;
    }
    if (section === "wordGoal") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) wordGoal = parseWords(m[1]);
      continue;
    }
    if (section === "dichotomyMidHidden") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        dichotomyMidHidden = m[1].trim() === "true";
        dichMidSeen = true;
      }
      continue;
    }
    if (section === "dichotomyHidden") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) dichotomyHidden = m[1].trim() === "true";
      continue;
    }
    if (section === "circleStagesHidden") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) circleStagesHidden = m[1].trim() === "true";
      continue;
    }
    if (section === "tagLib" || section === "tagRefs" || section === "tagRes") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        const p = m[1].split("|").map((x) => x.trim());
        if (section === "tagLib" && p[0])
          tagLib.push({
            id: p[0],
            name: decT(p[1]),
            type: decT(p[2]),
            colour: p[3] || "",
            aliases: (p[4] || "").split(",").filter(Boolean).map(decT),
            extra: p.slice(5),
          });
        else if (section === "tagRefs" && p[0])
          tagRefs.push({
            text: decT(p[0]),
            mode: TAG_REF_MODES.includes(p[1]) ? p[1] : "ignore",
            candidateTagIds: (p[2] || "").split(",").filter(Boolean),
          });
        else if (section === "tagRes" && p[0])
          tagRes.push({ sceneId: p[0], ref: decT(p[1]), tagId: p[2] || "" });
      }
      continue;
    }
    if (section && section !== "cards") {
      const m = line.match(/^-\s+(.*)$/);
      if (m && m[1].trim()) {
        if (section === "characters") characters.push(plain(m[1].trim()));
        else if (section === "themes") themes.push(plain(m[1].trim()));
        else if (section === "threads") threads.push(plain(m[1].trim()));
        else if (section === "tagTypes") tagTypes.push(plain(m[1].trim()));
        else if (section === "circleStages") circleStages.push(unesc(m[1].trim()));
        else if (section === "dichotomy") dichotomy.push(unesc(m[1].trim()));
      }
    }
  }
  pushCurrent();
  cards.forEach((c) => {
    if (c.act) c.act = 1;
  });
  let finalChapters = chapters;
  if (finalChapters.length === 0) {
    finalChapters = [{ id: uid(), title: "Chapter 1" }];
  }
  const fallbackChapterId = finalChapters[0].id;
  cards.forEach((c) => {
    if (!c.chapterId) c.chapterId = fallbackChapterId;
  });
  const finalTagTypes =
    tagTypes.length > 0
      ? tagTypes
      : Array.from(
          new Set(
            cards.flatMap((c) =>
              (c.tags || [])
                .filter((t) => t.type !== "Thread" && t.type !== "TagLink")
                .map((t) => t.type),
            ),
          ),
        );
  const finalCircleStages = circleStages.length === 8 ? circleStages : CIRCLE_STAGES;
  cards.forEach((c) => {
    if (c.draft && (c.words === undefined || c.words === null)) {
      const w = draftWords(c.draft);
      if (w > 0) c.words = w;
    }
  });
  return {
    cards,
    characters,
    themes,
    threads,
    tagTypes: finalTagTypes,
    tagLib,
    tagRefs,
    tagRes,
    threadNotes,
    threadColors,
    chapterColors,
    threadLanes,
    threadResolved,
    chapters: finalChapters,
    circleStages: finalCircleStages,
    circleStagesHidden,
    dichotomy: dichotomy.length === 8 ? dichotomy : DICHOTOMY_DEFAULT,
    dichotomyHidden,
    dichotomyMidHidden: dichMidSeen ? dichotomyMidHidden : dichotomyHidden,
    wordGoal,
    title,
    chapterNotes,
    bookNotes,
    parts: parts
      .map((p) => ({
        ...p,
        chapterIds: p.chapterIds.filter((id) => finalChapters.some((c) => c.id === id)),
      }))
      .filter((p) => p.chapterIds.length),
    partNotes,
    ideas,
  };
}
