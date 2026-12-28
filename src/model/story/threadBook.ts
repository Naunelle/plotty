/* Plot threads. A thread is a name, linked to scenes by tags. */
import { blankCard } from "../cards.ts";
import { hashColorIndex } from "../colours.ts";
import { Trait, type Host } from "../entity.ts";
import { uid } from "../id.ts";
import { filterKept, mapKept, renameKey, withoutKey, type Records } from "../lists.ts";
import { Scene, changeScene, changeScenes } from "../scene.ts";
import { Thread } from "../thread.ts";
import type { ThreadLink } from "../traits/stops.ts";
import { inThread } from "../traits/taggable.ts";
import type { Card, CardTag, StoryState } from "../types.ts";
import type { ThreadPlace } from "./intensities.ts";
import type { SceneOrder } from "./sceneOrder.ts";

type HasThreads = Pick<
  StoryState,
  "cards" | "threads" | "threadNotes" | "threadColors" | "threadLanes" | "threadResolved"
>;

interface ThreadConfig {
  order: Pick<SceneOrder<unknown>, "sort">;
  /** A thread without a colour of its own takes one of these, by its name. */
  colours: string[];
  /** What a scene is to its thread, by where it comes. */
  roles: { first: string; middle: string; last: string };
}

/** The role of a link that is still to be worked out. */
const UNSETTLED = "auto";

export class ThreadBook<Self> extends Trait<HasThreads, Self> {
  private readonly config: ThreadConfig;

  constructor(host: Host<HasThreads, Self>, config: ThreadConfig) {
    super(host);
    this.config = config;
  }

  /** Makes the same change to everything that is kept by thread name. */
  private records(change: <V>(record: Records<V>) => Record<string, V>) {
    const { threadNotes, threadColors, threadLanes, threadResolved } = this.data;
    return {
      threadNotes: change(threadNotes),
      threadColors: change(threadColors),
      threadLanes: change(threadLanes),
      threadResolved: change(threadResolved),
    };
  }

  /** Every thread, with what the story keeps under its name. */
  all(): Thread[] {
    const { cards, threads, threadNotes, threadColors, threadResolved } = this.data;
    const lanes = this.lanes(threads);
    const links = new Map(threads.map((name): [string, ThreadLink[]] => [name, []]));
    for (const { id: cardId, title, tags } of this.config.order.sort(cards, (c) => c.id))
      for (const { type, id, note = "", role = "" } of tags)
        if (type === "Thread") links.get(note)?.push({ id, cardId, title, role });
    return threads.map(
      (name) =>
        new Thread({
          name,
          notes: threadNotes?.[name] ?? "",
          colour: this.colourOf(name),
          ownColour: threadColors?.[name] || null,
          lane: lanes[name],
          isResolved: !!threadResolved?.[name],
          links: links.get(name) ?? [],
        }),
    );
  }

  /** The row of each thread in Web. A thread that was never given one takes the first free row. */
  private lanes(threads: string[]): Record<string, number> {
    const lanes = { ...this.data.threadLanes };
    for (const name of threads) {
      if (name in lanes) continue;
      const used = new Set(Object.values(lanes));
      let free = 0;
      while (used.has(free)) free++;
      lanes[name] = free;
    }
    return lanes;
  }

  /** Adds a thread without scenes, in a row of its own. An empty name, or one in use, changes nothing. */
  add(newName: string): Self {
    const name = newName.trim();
    const { threads } = this.data;
    if (!name || threads.includes(name)) return this.unchanged();
    const all = [...threads, name];
    return this.host.with({ threads: all, threadLanes: this.lanes(all) });
  }

  resolve(name: string, isResolved: boolean): Self {
    const { threadResolved } = this.data;
    return this.host.with({
      threadResolved: {
        ...withoutKey(threadResolved, name),
        ...(isResolved && { [name]: true }),
      },
    });
  }

  /** Gives a thread a colour. Without one, it goes back to the colour that fits its name. */
  recolour(name: string, colour: string | null): Self {
    const { threadColors } = this.data;
    return this.host.with({
      threadColors: { ...withoutKey(threadColors, name), ...(colour && { [name]: colour }) },
    });
  }

  /** Writes the notes on a thread. */
  write(name: string, notes: string): Self {
    return this.host.with({ threadNotes: { ...this.data.threadNotes, [name]: notes } });
  }

  /** Takes every scene out of its threads. The threads stay. */
  clearLinks(): Self {
    return this.host.with({ cards: this.withoutLinks() });
  }

  /** Takes away every thread, with all that is kept by its name. Passage notes stay, without a thread. */
  clear(): Self {
    const { threads } = this.data;
    return this.host.with({
      ...this.records(() => ({})),
      threads: [],
      cards: threads.reduce(
        (cards, name) =>
          changeScenes(cards, ({ passageNotes }) => passageNotes.moveThread(name, "")),
        this.withoutLinks(),
      ),
    });
  }

  private withoutLinks(): Card[] {
    return changeScenes(this.data.cards, ({ tags }) => tags.remove((t) => t.type === "Thread"));
  }

  /** An empty name, or one in use, changes nothing. The thread keeps the colour it was shown in. */
  rename(from: string, to: string): Self {
    const name = to.trim();
    const { cards, threads } = this.data;
    if (!name || name === from || threads.includes(name)) return this.unchanged();
    const records = this.records((record) => renameKey(record, from, name));
    return this.host.with({
      ...records,
      threads: mapKept(threads, (t) => (t === from ? name : t)),
      threadColors: {
        [name]: this.defaultColour(from),
        ...records.threadColors,
      },
      cards: changeScenes(cards, (scene) =>
        scene.tags
          .change(inThread(from), (t) => ({ ...t, note: name }))
          .passageNotes.moveThread(from, name),
      ),
    });
  }

  /**
   * Renames a thread. If another has the name already, the two become one, and
   * what the other had of its own stays. No scene is linked to it twice.
   */
  renameOrMerge(from: string, to: string): Self {
    const name = to.trim();
    const { cards, threads } = this.data;
    if (!name || name === from || !threads.includes(name)) return this.rename(from, to);
    return this.host.with({
      ...this.records((record) => ({
        ...(record && from in record && { [name]: record[from] }),
        ...withoutKey(record, from),
      })),
      threadColors: { ...withoutKey(this.data.threadColors, from), [name]: this.colourOf(name) },
      threads: filterKept(threads, (t) => t !== from),
      cards: changeScenes(cards, (scene) => {
        const moved = scene.passageNotes.moveThread(from, name);
        const both = moved.tags.has(inThread(name))
          ? moved.tags.remove(inThread(from))
          : moved.tags.change(inThread(from), (t) => ({ ...t, note: name }));
        return both.tags.change(inThread(name), (t) => ({ ...t, role: UNSETTLED }));
      }),
    });
  }

  /** Deletes a thread and its links. Passage notes that belonged to it stay, without a thread. */
  delete(name: string): Self {
    return this.host.with({
      ...this.records((record) => withoutKey(record, name)),
      threads: filterKept(this.data.threads, (t) => t !== name),
      cards: changeScenes(this.data.cards, (scene) =>
        scene.tags.remove(inThread(name)).passageNotes.moveThread(name, ""),
      ),
    });
  }

  /** Links a scene by hand, in a chosen role. */
  addScene(name: string, cardId: string, role: string): Self {
    return this.host.with({
      cards: changeScene(this.data.cards, cardId, ({ tags }) =>
        tags.add({ type: "Thread", role, note: name }),
      ),
    });
  }

  /**
   * Links a scene to a thread, which is made if it is new. Its place in the story
   * decides the role. A scene that is in the thread already isn't added again.
   */
  link(cardId: string, name: string): Self {
    const note = name.trim();
    const { cards, threads } = this.data;
    if (!note) return this.unchanged();
    return this.host.with({
      threads: threads.includes(note) ? threads : [...threads, note],
      cards: changeScene(cards, cardId, (scene) =>
        scene.tags.has(inThread(note))
          ? scene
          : scene.tags.add({ type: "Thread", role: UNSETTLED, note }),
      ),
    });
  }

  /** Removes one link of a scene. The links that are left in that thread get their role again. */
  unlink(cardId: string, linkId: string): Self {
    const { cards } = this.data;
    const card = cards.find((c) => c.id === cardId);
    const gone = card?.tags.find((t) => t.id === linkId && t.type === "Thread");
    if (!gone) return this.unchanged();
    return this.host.with({
      cards: changeScenes(cards, (scene) =>
        scene.tags
          .remove((t) => t === gone)
          .tags.change(inThread(gone.note ?? ""), (t) => ({ ...t, role: UNSETTLED })),
      ),
    });
  }

  /** Takes scenes out of threads. The scenes that are left in those threads get their role again. */
  takeOut(places: ThreadPlace[]): Self {
    const inAny = (names: string[]) => (t: CardTag) =>
      t.type === "Thread" && names.includes(t.note ?? "");
    const { cards } = this.data;
    const gone = places.filter(({ cardId, thread }) =>
      cards.some((c) => c.id === cardId && c.tags.some(inThread(thread))),
    );
    const left = gone.map((p) => p.thread);
    return this.host.with({
      cards: changeScenes(cards, (scene) => {
        const own = gone.filter((p) => p.cardId === scene.data.id).map((p) => p.thread);
        return scene.tags
          .remove(inAny(own))
          .tags.change(inAny(left), (t) => ({ ...t, role: UNSETTLED }));
      }),
    });
  }

  /** Adds a new, unplaced scene that is linked to the thread. Its role is worked out, unless told. */
  addNewScene(name: string, title: string, chapterId: string | null, role = UNSETTLED): Self {
    const id = uid();
    const tags = [{ id: uid(), type: "Thread", role, note: name }];
    return this.host.with({
      cards: [...this.data.cards, blankCard({ id, title, chapterId, tags })],
    });
  }

  /** Gives every link to a thread the role that fits its place in the story. */
  private withRoles(cards: Card[], name: string): Card[] {
    const { first, middle, last } = this.config.roles;
    const linked = this.config.order.sort(
      cards.filter((c) => c.tags.some(inThread(name))),
      (c) => c.id,
    );
    const roles = new Map(
      linked.map((c, i) => [c.id, i === 0 ? first : i === linked.length - 1 ? last : middle]),
    );
    return changeScenes(cards, (scene) => {
      const role = roles.get(scene.data.id);
      return scene.tags.change(inThread(name), (t) => (t.role === role ? t : { ...t, role }));
    });
  }

  /** Works out the roles of every thread that has a link waiting for one. */
  settle(): Self {
    const waiting = new Set(
      this.data.cards
        .flatMap((c) => c.tags)
        .filter((t) => t.type === "Thread" && t.role === UNSETTLED)
        .map((t) => t.note ?? ""),
    );
    const cards = [...waiting].reduce((now, name) => this.withRoles(now, name), this.data.cards);
    return this.host.with({ cards });
  }

  private linked(cards: Card[], cardId: string, name: string): Card[] {
    if (!name || !cards.some((c) => c.id === cardId)) return cards;
    const next = changeScene(cards, cardId, (scene) =>
      scene.tags.has(inThread(name))
        ? scene
        : scene.tags.add({
            type: "Thread",
            role: this.config.roles.middle,
            note: name,
            viaNote: true,
          }),
    );
    return this.withRoles(next, name);
  }

  private unlinked(cards: Card[], cardId: string, name: string): Card[] {
    const byNote = (t: CardTag) => inThread(name)(t) && !!t.viaNote;
    const card = cards.find((c) => c.id === cardId);
    if (!name || !card?.tags.some(byNote)) return cards;
    if (new Scene(card).passageNotes.mention(name)) return cards;
    return changeScenes(cards, (scene) =>
      scene.data.id === cardId
        ? scene.tags.remove(byNote)
        : scene.tags.change(inThread(name), (t) => ({ ...t, role: UNSETTLED })),
    );
  }

  /** Links a scene because one of its passage notes belongs to the thread. */
  linkByNote(cardId: string, name: string): Self {
    return this.host.with({ cards: this.linked(this.data.cards, cardId, name) });
  }

  /** Removes such a link once no note needs it. Links made by hand stay. */
  unlinkByNote(cardId: string, name: string): Self {
    return this.host.with({ cards: this.unlinked(this.data.cards, cardId, name) });
  }

  private threadOfNote(cardId: string, noteId: string): string {
    const card = this.data.cards.find((c) => c.id === cardId);
    return card?.critique?.find((n) => n.id === noteId)?.thread ?? "";
  }

  /** Moves a passage note to another thread, or to none with "". The scene's links follow. */
  moveNote(cardId: string, noteId: string, name: string): Self {
    const moved = changeScene(this.data.cards, cardId, (scene) =>
      scene.passageNotes.change(noteId, { thread: name }),
    );
    const left = this.unlinked(moved, cardId, this.threadOfNote(cardId, noteId));
    return this.host.with({ cards: this.linked(left, cardId, name) });
  }

  /** Deletes a passage note with its highlight, and the link to a thread that it made. */
  deleteNote(cardId: string, noteId: string): Self {
    const cards = changeScene(this.data.cards, cardId, (scene) =>
      scene.draft.unmark(noteId).passageNotes.remove(noteId),
    );
    return this.host.with({
      cards: this.unlinked(cards, cardId, this.threadOfNote(cardId, noteId)),
    });
  }

  /** Comments on a scene's place in a thread. */
  comment(cardId: string, name: string, comment: string): Self {
    return this.host.with({
      cards: changeScene(this.data.cards, cardId, ({ tags }) =>
        tags.change(inThread(name), (t) => ({ ...t, comment })),
      ),
    });
  }

  /** The colour a thread is shown in. */
  colourOf(name: string): string {
    return this.data.threadColors?.[name] || this.defaultColour(name);
  }

  private defaultColour(name: string): string {
    const { colours } = this.config;
    return colours[hashColorIndex(name) % colours.length];
  }
}
