/* Finding tags in the text of scenes. */
import { Trait } from "../entity.ts";
import { readScene, type SceneText } from "../sceneText.ts";
import { STOP_WORDS } from "../stopWords.ts";
import { Tag, tagKey } from "../tag.ts";
import { linkTo } from "../traits/taggable.ts";
import type { Card, ProjectScan, ScanResult, StoryState, TagRef } from "../types.ts";
import { wholeWords } from "../wholeWords.ts";

/** A name as it was first written, the tags that have it, and any rule set for it. */
interface TagForm {
  form: string;
  tagIds: Set<string>;
  ref: TagRef | null;
}

interface FoundTag {
  tagId: string;
  forms: { form: string; count: number }[];
}

const CAPITALISED = /\p{Lu}[\p{L}'\u2019]*(?:[ \t]+\p{Lu}[\p{L}'\u2019]*)*/gu;
const MAX_SUGGESTIONS = 60;

/** The capitalised names in a text. A capital that only starts a sentence doesn't count. */
function capitalisedNames(text: string): string[] {
  return [...text.matchAll(CAPITALISED)].flatMap((m) => {
    const before = text.slice(0, m.index).replace(/[ \t"\u201c\u2018'([]+$/, "");
    const startsSentence = !before || /[.!?\n]$/.test(before);
    const words = m[0].split(/[ \t]+/).map((w) => w.replace(/['\u2019]s$/i, ""));
    if (!startsSentence) return [words.join(" ")];
    if (words.length < 2) return [];
    return [(STOP_WORDS.has(words[0].toLowerCase()) ? words.slice(1) : words).join(" ")];
  });
}

export class TagSearch<Self> extends Trait<Pick<StoryState, "cards" | "tagLib" | "tagRefs">, Self> {
  /** Every name that means something, by its key. */
  forms(): Map<string, TagForm> {
    const forms = new Map<string, TagForm>();
    const entry = (form: string): TagForm => {
      const known = forms.get(tagKey(form)) ?? { form, tagIds: new Set(), ref: null };
      if (tagKey(form)) forms.set(tagKey(form), known);
      return known;
    };
    for (const tag of this.data.tagLib ?? [])
      for (const name of new Tag(tag).names.all()) entry(name).tagIds.add(tag.id);
    for (const ref of this.data.tagRefs ?? []) entry(ref.text).ref = ref;
    return forms;
  }

  /** The names of a tag that can't mean anything else. */
  safeForms(tagId: string): string[] {
    const tag = this.data.tagLib?.find((t) => t.id === tagId);
    if (!tag) return [];
    const forms = this.forms();
    return new Tag(tag).names.all().filter((name) => {
      const form = forms.get(tagKey(name));
      return form && !form.ref && form.tagIds.size === 1;
    });
  }

  inText(text: string): ScanResult {
    const forms = this.forms();
    const result: ScanResult = { matches: [], ambiguous: [] };
    if (!text || !forms.size) return result;
    const counts = new Map<string, number>();
    for (const [hit] of text.matchAll(wholeWords([...forms.keys()])))
      counts.set(tagKey(hit), (counts.get(tagKey(hit)) ?? 0) + 1);
    // In the order they come up in the text.
    for (const [key, count] of counts) {
      const { form, tagIds, ref } = forms.get(key) ?? { form: key, tagIds: [], ref: null };
      const [tagId, ...others] = tagIds;
      if (ref) {
        const { mode, candidateTagIds } = ref;
        result.ambiguous.push({ kind: "ref", text: form, count, mode, candidateTagIds });
      } else if (others.length) {
        const candidateTagIds = [tagId, ...others];
        result.ambiguous.push({
          kind: "shared",
          text: form,
          count,
          mode: "ignore",
          candidateTagIds,
        });
      } else result.matches.push({ tagId, form, count });
    }
    const position = new Map((this.data.tagLib ?? []).map((t, i) => [t.id, i]));
    const at = (tagId: string) => position.get(tagId) ?? 0;
    result.matches.sort((a, b) => at(a.tagId) - at(b.tagId) || b.count - a.count);
    return result;
  }

  inScene(card: Card, texts?: SceneText[]): ScanResult {
    return this.inText(readScene(card, texts));
  }

  /** The tags named in a scene that it doesn't have yet, with their most used name first. */
  newInScene(card: Card): FoundTag[] {
    const { matches } = this.inScene(card);
    return [...new Set(matches.map((m) => m.tagId))]
      .filter((tagId) => !card.tags.some(linkTo(tagId)))
      .map((tagId) => ({
        tagId,
        forms: matches.filter((m) => m.tagId === tagId).sort((a, b) => b.count - a.count),
      }));
  }

  inStory(texts?: SceneText[]): ProjectScan {
    const perScene: ProjectScan["perScene"] = {};
    const tags: ProjectScan["tags"] = Object.fromEntries(
      (this.data.tagLib ?? []).map((t) => [
        t.id,
        { forms: {}, total: 0, scenes: [], untaggedScenes: [] },
      ]),
    );
    for (const card of this.data.cards) {
      const found = this.inScene(card, texts);
      perScene[card.id] = found;
      const linked = new Set(card.tags.filter((t) => t.type === "TagLink").map((t) => t.tagId));
      for (const { tagId, form, count } of found.matches) {
        const tag = tags[tagId];
        tag.forms[form] = (tag.forms[form] ?? 0) + count;
        tag.total += count;
        tag.scenes.push(card.id);
        if (!linked.has(tagId)) tag.untaggedScenes.push(card.id);
      }
    }
    return { perScene, tags };
  }

  /** Names used in at least two scenes that aren't tags yet. */
  suggestions(): { text: string; count: number }[] {
    const known = this.forms();
    const found = new Map<string, { text: string; scenes: Set<string> }>();
    for (const card of this.data.cards)
      for (const text of capitalisedNames(readScene(card))) {
        const key = tagKey(text);
        if (key.length < 2 || known.has(key) || STOP_WORDS.has(key)) continue;
        const entry = found.get(key) ?? { text, scenes: new Set() };
        entry.scenes.add(card.id);
        found.set(key, entry);
      }
    return [...found.values()]
      .map(({ text, scenes }) => ({ text, count: scenes.size }))
      .filter((s) => s.count >= 2)
      .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
      .slice(0, MAX_SUGGESTIONS);
  }
}
