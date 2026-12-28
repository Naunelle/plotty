/* The scenes that a thread runs through, from its first to its last. */
import { Trait, type Host } from "../entity.ts";

/** A scene's link to a thread. */
export interface ThreadLink {
  id: string;
  cardId: string;
  /** The scene's title. */
  title: string;
  role: string;
}

export interface ThreadStop extends ThreadLink {
  /** What the scene is to the thread, such as "Step 2". */
  label: string;
}

interface StopsConfig {
  roles: { first: string; middle: string; last: string };
  nameOf: (role: string) => string;
}

export class Stops<Self> extends Trait<{ links: ThreadLink[] }, Self> {
  private readonly config: StopsConfig;

  constructor(host: Host<{ links: ThreadLink[] }, Self>, config: StopsConfig) {
    super(host);
    this.config = config;
  }

  /** The first scene, the steps with their numbers, and the last scene. */
  list(): ThreadStop[] {
    const { roles, nameOf } = this.config;
    const { links } = this.data;
    const isEnd = ({ role }: ThreadLink) => role === roles.first || role === roles.last;
    const steps = links.filter((link) => link.role === roles.middle);
    return [
      ...links.filter((link) => link.role === roles.first),
      ...links.filter((link) => !isEnd(link)),
      ...links.filter((link) => link.role === roles.last),
    ].map((link) => ({
      ...link,
      label:
        link.role === roles.middle
          ? `${nameOf(link.role)} ${steps.indexOf(link) + 1}`
          : nameOf(link.role),
    }));
  }
}
