/* Plot threads. A thread is a name, linked to scenes by tags. */
import { blankCard } from "../cards.ts";
import { hashColorIndex } from "../colours.ts";
import { Trait, type Host } from "../entity.ts";
import { uid } from "../id.ts";
import { filterKept, mapKept, renameKey, withoutKey, type Records } from "../lists.ts";
import { changeScene, changeScenes } from "../scene.ts";
import { inThread } from "../traits/taggable.ts";
import type { Card, StoryState } from "../types.ts";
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

  /** An empty name, or one in use, changes nothing. The thread keeps the colour it was shown in. */
  rename(from: string, to: string): Self {
    const name = to.trim();
    const { cards, threads } = this.data;
    if (!name || name === from || threads.includes(name)) return this.unchanged();
    const { colours } = this.config;
    const records = this.records((record) => renameKey(record, from, name));
    return this.host.with({
      ...records,
      threads: mapKept(threads, (t) => (t === from ? name : t)),
      threadColors: {
        [name]: colours[hashColorIndex(from) % colours.length],
        ...records.threadColors,
      },
      cards: changeScenes(cards, (scene) =>
        scene.tags
          .change(inThread(from), (t) => ({ ...t, note: name }))
          .passageNotes.moveThread(from, name),
      ),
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

  /** Links a scene to a thread, which is made if it is new. Its place in the story decides the role. */
  link(cardId: string, name: string): Self {
    const note = name.trim();
    const { cards, threads } = this.data;
    if (!note) return this.unchanged();
    return this.host.with({
      threads: threads.includes(note) ? threads : [...threads, note],
      cards: changeScene(cards, cardId, ({ tags }) =>
        tags.add({ type: "Thread", role: UNSETTLED, note }),
      ),
    });
  }

  /** Removes one link of a scene. Its other links to that thread get their role again. */
  unlink(cardId: string, linkId: string): Self {
    return this.host.with({
      cards: changeScene(this.data.cards, cardId, (scene) => {
        const gone = scene.data.tags.find((t) => t.id === linkId && t.type === "Thread");
        if (!gone) return scene;
        return scene.tags
          .remove((t) => t === gone)
          .tags.change(inThread(gone.note ?? ""), (t) => ({ ...t, role: UNSETTLED }));
      }),
    });
  }

  /** Adds a new, unplaced scene that is linked to the thread. */
  addNewScene(name: string, title: string, role: string, chapterId: string | null): Self {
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

  /** Links a scene because one of its passage notes belongs to the thread. */
  linkByNote(cardId: string, name: string): Self {
    const { cards } = this.data;
    if (!name || !cards.some((c) => c.id === cardId)) return this.unchanged();
    const linked = changeScene(cards, cardId, (scene) =>
      scene.tags.has(inThread(name))
        ? scene
        : scene.tags.add({
            type: "Thread",
            role: this.config.roles.middle,
            note: name,
            viaNote: true,
          }),
    );
    return this.host.with({ cards: this.withRoles(linked, name) });
  }

  /** Removes such a link once no note needs it. Links made by hand stay. */
  unlinkByNote(cardId: string, name: string): Self {
    const byNote = inThread(name);
    const isNoteLink = (scene: { tags: Card["tags"] }) =>
      scene.tags.some((t) => byNote(t) && t.viaNote);
    const card = this.data.cards.find((c) => c.id === cardId);
    if (!name || !card || !isNoteLink(card)) return this.unchanged();
    if (card.critique?.some((n) => n.thread === name)) return this.unchanged();
    return this.host.with({
      cards: changeScenes(this.data.cards, (scene) =>
        scene.data.id === cardId
          ? scene.tags.remove((t) => byNote(t) && !!t.viaNote)
          : scene.tags.change(byNote, (t) => ({ ...t, role: UNSETTLED })),
      ),
    });
  }
}
