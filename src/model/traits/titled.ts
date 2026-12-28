import { Trait } from "../entity.ts";

export class Titled<Self> extends Trait<{ title: string }, Self> {
  rename(title: string): Self {
    return this.host.with({ title });
  }
}
