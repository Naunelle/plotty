/*
 * The new classes behind the prototype's function names, so that both can be run
 * side by side. Only the comparison uses this.
 */
import { isStarter } from "../model/cards.ts";
import { renameKey } from "../model/lists.ts";
import { sceneGroups } from "../model/sceneGroups.ts";
import { clickSelection, type ClickKeys } from "../model/selection.ts";
import { Scene } from "../model/scene.ts";
import { draftOf, readScene, refContext, summaryOf } from "../model/sceneText.ts";
import { Story } from "../model/story.ts";
import { keepTitle, sectionTitle } from "../model/story/manuscriptImport.ts";
import { anyScene, inDraft, inSummary, taggedWith } from "../model/story/tagReplacement.ts";
import { STOP_WORDS } from "../model/stopWords.ts";
import { TAG_REF_MODES, tagKey } from "../model/tag.ts";
import type {
  Card,
  CardTag,
  Chapter,
  DraftSection,
  DropSpec,
  SectionMatch,
  Sticker,
  StoryState,
  TagData,
  TagRef,
} from "../model/types.ts";
import { all, cleanHtml, none, readable } from "../storage/sanitize.ts";
import { neonColour } from "../theme/neon.ts";
import { card, emptyStory } from "./stories.ts";

const storyOf = (cards: Card[], chapters?: Chapter[] | null) =>
  new Story({ ...emptyStory, cards, chapters: chapters ?? [] });
const direction = (dir: number) => (dir > 0 ? 1 : -1);
const texts = (o?: { summary?: boolean }) => (o?.summary ? [draftOf, summaryOf] : [draftOf]);

export const oldNames = {
  neonStr: neonColour,

  STOP_WORDS,
  TAG_REF_MODES,
  tagKey,
  refContext,
  starterCardIds: (cards: Card[] | null | undefined) =>
    (cards ?? []).filter(isStarter).map((c) => c.id),
  getPlacedInOrder: (cards: Card[], chapters?: Chapter[] | null) =>
    storyOf(cards, chapters).order.placed(),
  chronoOrderMap: (cards: Card[], chapters?: Chapter[] | null) =>
    storyOf(cards, chapters).order.positions(),
  nudgeWithActAdoption: (cards: Card[], index: number, dir: number) =>
    storyOf(cards).moves.nudge(cards[index]?.id, direction(dir)).data.cards,
  relocateCard: (cards: Card[], id: string, spec: DropSpec) =>
    storyOf(cards).moves.relocate(id, spec).data.cards,
  bookDrop: (
    s: StoryState,
    id: string,
    targetId: string,
    pos: "before" | "after",
    unplace?: boolean,
  ) => new Story(s).moves.drop(id, targetId, pos, unplace ? null : undefined).data,
  moveByOne: (s: StoryState, ids: string[], dir: number) =>
    new Story(s).moves.step(ids, direction(dir)).data,
  withDraft: (card: Card, draft: string) => new Scene(card).draft.write(draft).data,
  stickerApply: (list: Sticker[], kind: string, label?: string) =>
    new Scene(card({ stickers: list })).stickers.toggle(kind, label).data.stickers,
  nextSelection: (
    ids: string[],
    id: string,
    keys: ClickKeys,
    order: string[],
    anchor: { current: string | null },
  ) => {
    const next = clickSelection({ ids, anchor: anchor.current }, id, keys, order);
    anchor.current = next.anchor;
    return next.ids;
  },
  detailGroups: (chapters: Chapter[], visible: { c: Card; i: number }[]) => {
    const shown = (cards: Card[]) => visible.filter((v) => cards.includes(v.c));
    return sceneGroups(
      visible.map((v) => v.c),
      chapters,
    )
      .map(({ key, title, placed, unplaced }) => ({
        id: key,
        title,
        items: shown([...placed, ...unplaced]),
        placed: shown(placed),
        unplaced: shown(unplaced),
      }))
      .filter((g) => g.items.length > 0);
  },
  numberThreadSteps: <T extends { cardId: string }>(steps: T[], order: Record<string, number>) => {
    const ids = Object.keys(order).sort((a, b) => order[a] - order[b]);
    return storyOf(ids.map((id) => card({ id }))).order.number(steps);
  },
  wordStats: (cards: Card[], goal: number | null) =>
    new Story({ ...emptyStory, cards, wordGoal: goal }).words.stats(),

  tagAdd: (s: StoryState, tag: Parameters<Story["tags"]["add"]>[0]) => {
    const added = new Story(s).tags.add(tag);
    return { state: added.story.data, tag: added.tag };
  },
  tagUpdate: (s: StoryState, id: string, patch: Partial<TagData>) =>
    new Story(s).tags.update(id, patch).data,
  tagRename: (s: StoryState, id: string, name: string) => new Story(s).tags.rename(id, name).data,
  tagAliasAdd: (s: StoryState, id: string, alias: string) =>
    new Story(s).tags.addAlias(id, alias).data,
  tagAliasRemove: (s: StoryState, id: string, alias: string) =>
    new Story(s).tags.removeAlias(id, alias).data,
  tagDelete: (s: StoryState, id: string) => new Story(s).tags.delete(id).data,
  tagMerge: (s: StoryState, from: string, into: string) => new Story(s).tags.merge(from, into).data,
  tagLink: (s: StoryState, cardId: string, tagId: string, extra?: Partial<CardTag>) =>
    new Story(s).tagLinks.add(cardId, tagId, extra).data,
  tagUnlink: (s: StoryState, cardId: string, linkId: string) =>
    new Story(s).tagLinks.remove(cardId, linkId).data,
  tagRefSet: (s: StoryState, ref: Parameters<Story["tagReferences"]["set"]>[0]) =>
    new Story(s).tagReferences.set(ref).data,
  tagResolve: (s: StoryState, sceneId: string, ref: string, tagId: string) =>
    new Story(s).tagReferences.resolve(sceneId, ref, tagId).data,
  scanText: (text: string, tagLib?: TagData[], tagRefs?: TagRef[]) =>
    new Story({ ...emptyStory, tagLib, tagRefs }).tagSearch.inText(text),
  sceneScanText: (c: Card, o?: { summary?: boolean }) => readScene(c, texts(o)),
  scanScene: (c: Card, s: StoryState, o?: { summary?: boolean }) =>
    new Story(s).tagSearch.inScene(c, texts(o)),
  scanProject: (s: StoryState, o?: { summary?: boolean }) =>
    new Story(s).tagSearch.inStory(texts(o)),
  tagFormsMap: (s: StoryState) =>
    new Map(
      [...new Story(s).tagSearch.forms()].map(([key, f]) => [key, { ...f, ref: f.ref !== null }]),
    ),
  tagSafeForms: (s: StoryState, tagId: string) => new Story(s).tagSearch.safeForms(tagId),
  findUnassigned: (s: StoryState) => new Story(s).tagSearch.suggestions(),
  tagReplaceIn: (text: string, s: StoryState, chosen: Set<string>, fn: (m: string) => string) =>
    new Story(s).tagReplacement.rewriter([...chosen], fn)(text),
  tagReplaceApply: (
    s: StoryState,
    tagId: string,
    names: string[],
    by: string,
    o: { drafts?: boolean; text?: boolean; onlyTagged?: boolean; rename?: boolean },
  ) => {
    const replaced = new Story(s).tagReplacement.apply({
      tagId,
      names,
      by,
      scenes: o.onlyTagged ? taggedWith(tagId) : anyScene,
      texts: [...(o.drafts ? [inDraft] : []), ...(o.text ? [inSummary] : [])],
    });
    return (o.rename ? replaced.tags.rename(tagId, by) : replaced).data;
  },

  threadMapKey: renameKey,
  threadRename: (s: StoryState, from: string, to: string) =>
    new Story(s).threads.rename(from, to).data,
  threadDelete: (s: StoryState, name: string) => new Story(s).threads.delete(name).data,
  threadAddRole: (s: StoryState, name: string, cardId: string, role: string) =>
    new Story(s).threads.addScene(name, cardId, role).data,
  threadNewCard: (
    s: StoryState,
    name: string,
    title: string,
    role: string,
    chapterId: string | null,
  ) => new Story(s).threads.addNewScene(name, title, role, chapterId).data,
  settleThreadRoles: (s: StoryState) => new Story(s).threads.settle().data,
  threadLinkScene: (s: StoryState, cardId: string, name: string) =>
    new Story(s).threads.linkByNote(cardId, name).data,
  threadUnlinkScene: (s: StoryState, cardId: string, name: string) =>
    new Story(s).threads.unlinkByNote(cardId, name).data,

  sanitizeDraftHtml: (
    html: string | null | undefined,
    keepMarks = true,
    keepColour = true,
    pasting = false,
  ) => {
    const mark = keepMarks ? all : none;
    if (!keepColour) return cleanHtml(html, { mark, colour: none, highlight: none });
    return cleanHtml(html, {
      mark,
      colour: pasting ? readable : all,
      highlight: pasting ? none : all,
    });
  },
  applyScrivenerImport: (
    s: StoryState,
    sections: DraftSection[],
    matches: SectionMatch[],
    rename?: boolean,
    removeStarters?: boolean,
    placement?: { mode: string } | null,
  ) => {
    const filled = new Story(s).manuscript.fill(sections, matches, {
      title: rename ? sectionTitle : keepTitle,
      act: placement?.mode === "acts" ? 1 : null,
    });
    return (removeStarters ? filled.starters.remove(matches.map((m) => m.target)) : filled).data;
  },
};
