/* The story's tags. Changing one also changes everything that points to it. */
import { Trait, type Host } from "../entity.ts";
import { uid } from "../id.ts";
import { mapKept } from "../lists.ts";
import { changeScenes } from "../scene.ts";
import { Tag, tagKey } from "../tag.ts";
import { linkTo } from "../traits/taggable.ts";
import type { StoryState, TagData } from "../types.ts";

type HasTagLibrary = Pick<StoryState, "cards" | "tagLib" | "tagRefs" | "tagRes">;

interface LibraryConfig {
  /** New tags take these colours in turn. */
  colours: string[];
}

interface NewTag {
  name: string;
  type?: string;
  colour?: string;
  aliases?: string[];
}

export class TagLibrary<Self> extends Trait<HasTagLibrary, Self> {
  private readonly config: LibraryConfig;

  constructor(host: Host<HasTagLibrary, Self>, config: LibraryConfig) {
    super(host);
    this.config = config;
  }

  private get list(): TagData[] {
    return this.data.tagLib ?? [];
  }

  private change(id: string, change: (tag: Tag) => Tag): Self {
    return this.host.with({
      tagLib: mapKept(this.list, (t) => (t.id === id ? change(new Tag(t)).data : t)),
    });
  }

  find(id: string): TagData | undefined {
    return this.list.find((t) => t.id === id);
  }

  named(name: string): TagData | undefined {
    return this.list.find((t) => tagKey(t.name) === tagKey(name));
  }

  /** The tag that has this as its name or as one of its other names. */
  known(name: string): TagData | undefined {
    return this.list.find((t) => new Tag(t).names.all().some((n) => tagKey(n) === tagKey(name)));
  }

  /** Another tag that also has this as one of its names. */
  sharing(id: string, name: string): TagData | undefined {
    const others = this.list.filter((t) => t.id !== id);
    return others.find((t) => new Tag(t).names.all().some((n) => tagKey(n) === tagKey(name)));
  }

  /** The types in use, in the order they were first used. */
  types(): string[] {
    return [...new Set(this.list.map((t) => t.type).filter(Boolean))];
  }

  /** The tags with this somewhere in one of their names. */
  matching(part: string): TagData[] {
    return this.list.filter((t) =>
      new Tag(t).names.all().some((n) => tagKey(n).includes(tagKey(part))),
    );
  }

  /** Some of the tags, by type. Those without one come last. */
  byType(tags: TagData[] = this.list): { type: string; tags: TagData[] }[] {
    return [...this.types(), ""]
      .map((type) => ({ type, tags: tags.filter((t) => t.type === type) }))
      .filter((group) => group.tags.length);
  }

  /** Adds a tag. A name in use gives the tag that has it, and an empty name gives none. */
  add({ name, type = "", colour = "", aliases = [] }: NewTag): {
    story: Self;
    tag: TagData | null;
  } {
    const known = this.named(name);
    if (known || !name.trim()) return { story: this.unchanged(), tag: known ?? null };
    const { colours } = this.config;
    const tag: TagData = {
      id: uid(),
      name: name.trim(),
      type: type.trim(),
      colour: colour || colours[this.list.length % colours.length],
      aliases: [...new Set(aliases.map((a) => a.trim()).filter(Boolean))],
      extra: [],
    };
    return { story: this.host.with({ tagLib: [...this.list, tag] }), tag };
  }

  update(id: string, patch: Partial<TagData>): Self {
    return this.change(id, (tag) => tag.with(patch));
  }

  /** An empty name, or one that another tag has, changes nothing. */
  rename(id: string, name: string): Self {
    const owner = this.named(name);
    if (!name.trim() || (owner && owner.id !== id)) return this.unchanged();
    return this.update(id, { name: name.trim() });
  }

  addAlias(id: string, alias: string): Self {
    if (!this.find(id)) return this.unchanged();
    return this.change(id, (tag) => tag.names.add(alias));
  }

  removeAlias(id: string, alias: string): Self {
    if (!this.find(id)) return this.unchanged();
    return this.change(id, (tag) => tag.names.remove(alias));
  }

  /** Deletes a tag with its links. Words assigned to it, and to no other tag, are ignored from then on. */
  delete(id: string): Self {
    const { cards, tagRefs = [], tagRes = [] } = this.data;
    return this.host.with({
      tagLib: this.list.filter((t) => t.id !== id),
      cards: changeScenes(cards, (scene) => scene.tags.remove(linkTo(id))),
      tagRefs: mapKept(tagRefs, (r) => {
        if (!r.candidateTagIds.includes(id)) return r;
        const candidateTagIds = r.candidateTagIds.filter((x) => x !== id);
        const orphaned = !candidateTagIds.length && r.mode === "assign";
        return { ...r, candidateTagIds, mode: orphaned ? "ignore" : r.mode };
      }),
      tagRes: tagRes.filter((x) => x.tagId !== id),
    });
  }

  /** Makes one tag part of another, which takes over its names and links. */
  merge(fromId: string, intoId: string): Self {
    const from = this.find(fromId);
    const into = this.find(intoId);
    if (!from || !into || from === into) return this.unchanged();
    const merged = new Tag(into).names.add(...new Tag(from).names.all()).data;
    const { cards, tagRefs = [], tagRes = [] } = this.data;
    return this.host.with({
      tagLib: this.list.filter((t) => t !== from).map((t) => (t === into ? merged : t)),
      cards: changeScenes(cards, ({ tags }) =>
        tags.has(linkTo(intoId))
          ? tags.remove(linkTo(fromId))
          : tags.change(linkTo(fromId), (t) => ({ ...t, tagId: intoId })),
      ),
      tagRefs: tagRefs.map((r) => ({
        ...r,
        candidateTagIds: [...new Set(r.candidateTagIds.map((id) => (id === fromId ? intoId : id)))],
      })),
      tagRes: mapKept(tagRes, (x) => (x.tagId === fromId ? { ...x, tagId: intoId } : x)),
    });
  }
}
