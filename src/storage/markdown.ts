/* The Markdown save format: a list of sections, each with its own reader and writer. */
import { uid } from "../model/id.ts";
import { draftWords } from "../model/drafts.ts";
import { CIRCLE_STAGES, DICHOTOMY_DEFAULT } from "../model/structure.ts";
import type { Card, Chapter, ParsedStory, StoryState } from "../model/types.ts";
import { ORIGINAL } from "./format/escaping.ts";
import type { Draft } from "./format/section.ts";
import { SECTIONS } from "./format/sections.ts";

const sectionsByName = new Map(SECTIONS.map((s) => [s.name.toLowerCase(), s]));

export function cardsToMarkdown(story: StoryState): string {
  const sections = SECTIONS.map((section) => {
    const text = section.write(story);
    return text === null ? "" : `## ${section.name}\n${text}`;
  });
  return `# STORY PLOT DATA\n\n${sections.join("")}`;
}

export function hasOldActs(md: string): boolean {
  return /^- act: *[2-9]/m.test(md) || /^- legacyAct:/m.test(md);
}

const emptyDraft = (): Draft => ({
  // A file says which version it is in its first section. Until then, assume the oldest.
  escaping: ORIGINAL,
  story: {
    cards: [],
    chapters: [],
    characters: [],
    themes: [],
    threads: [],
    tagTypes: [],
    tagLib: [],
    tagRefs: [],
    tagRes: [],
    threadNotes: {},
    threadColors: {},
    threadLanes: {},
    threadResolved: {},
    chapterColors: {},
    chapterNotes: {},
    bookNotes: "",
    circleStages: [],
    circleStagesHidden: false,
    dichotomy: [],
    dichotomyHidden: false,
    wordGoal: null,
    title: "",
    parts: [],
    partNotes: {},
    ideas: [],
  },
});

/** The kinds of label in use, for files that don't list them. */
function labelTypes(cards: Card[]): string[] {
  const types = cards.flatMap((c) => c.tags.map((t) => t.type));
  return [...new Set(types)].filter((type) => type !== "Thread" && type !== "TagLink");
}

/** Places a scene the current way, and fills in what older files left out. */
function completeCard(card: Card, chapters: Chapter[]): Card {
  return {
    ...card,
    act: card.act ? 1 : card.act,
    chapterId: card.chapterId || chapters[0].id,
    ...(card.draft && card.words == null && draftWords(card.draft)
      ? { words: draftWords(card.draft) }
      : {}),
  };
}

function complete({ story }: Draft): ParsedStory {
  const chapters = story.chapters.length ? story.chapters : [{ id: uid(), title: "Chapter 1" }];
  const isChapter = (id: string) => chapters.some((c) => c.id === id);
  return {
    ...story,
    chapters,
    cards: story.cards.map((c) => completeCard(c, chapters)),
    tagTypes: story.tagTypes.length ? story.tagTypes : labelTypes(story.cards),
    circleStages: story.circleStages.length === 8 ? story.circleStages : CIRCLE_STAGES,
    dichotomy: story.dichotomy.length === 8 ? story.dichotomy : DICHOTOMY_DEFAULT,
    dichotomyMidHidden: story.dichotomyMidHidden ?? story.dichotomyHidden,
    parts: story.parts
      .map((p) => ({ ...p, chapterIds: p.chapterIds.filter(isChapter) }))
      .filter((p) => p.chapterIds.length),
  };
}

/** Splits a file at its "## " headings. Anything before the first is left out. */
function splitSections(md: string): { name: string; lines: string[] }[] {
  const sections: { name: string; lines: string[] }[] = [];
  for (const line of md.replace(/\r\n/g, "\n").split("\n")) {
    const heading = line.match(/^##\s+(.*)$/);
    if (heading) sections.push({ name: heading[1].trim(), lines: [] });
    else sections.at(-1)?.lines.push(line);
  }
  return sections;
}

export function markdownToCards(md: string): ParsedStory {
  const draft = emptyDraft();
  for (const { name, lines } of splitSections(md)) {
    sectionsByName.get(name.toLowerCase())?.read(lines, draft);
  }
  return complete(draft);
}
