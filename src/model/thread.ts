import { Entity } from "./entity.ts";
import { Stops, type ThreadLink } from "./traits/stops.ts";

/** A thread, with everything that the story keeps under its name. */
interface ThreadData {
  name: string;
  notes: string;
  /** The colour it is shown in, and the one that the writer chose, if any. */
  colour: string;
  ownColour: string | null;
  /** Its row in Web, from 0. */
  lane: number;
  isResolved: boolean;
  /** In story order. */
  links: ThreadLink[];
}

/** What a scene is to a thread, as it is kept in the story, by where it comes. */
export const THREAD_ROLES = { first: "setup", middle: "step", last: "payoff" };

const ROLE_NAMES = new Map([
  [THREAD_ROLES.first, "Start"],
  [THREAD_ROLES.middle, "Step"],
  [THREAD_ROLES.last, "End"],
]);

/** What the writer sees for a role. A role that isn't known gets dots. */
export const roleName = (role = ""): string => ROLE_NAMES.get(role) ?? "…";

export class Thread extends Entity<ThreadData> {
  readonly stops = new Stops<Thread>(this, { roles: THREAD_ROLES, nameOf: roleName });
}
