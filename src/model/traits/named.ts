import { Trait } from "../entity.ts";

export class Named<Self> extends Trait<{ name: string }, Self> {
  rename(name: string): Self {
    return this.host.with({ name });
  }
}
