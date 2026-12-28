/* Something known by one name and any number of others. */
import { Trait, type Host } from "../entity.ts";
import { filterKept } from "../lists.ts";

interface HasAliases {
  name: string;
  aliases: string[];
}

interface AliasConfig {
  /** Two names with the same key are the same name. */
  key: (name: string) => string;
}

export class Aliased<Self> extends Trait<HasAliases, Self> {
  private readonly config: AliasConfig;

  constructor(host: Host<HasAliases, Self>, config: AliasConfig) {
    super(host);
    this.config = config;
  }

  all(): string[] {
    return [this.data.name, ...this.data.aliases];
  }

  /** Adds other names, leaving out empty ones and ones it already has. */
  add(...names: string[]): Self {
    const { key } = this.config;
    const known = new Set(this.all().map(key));
    const added = names
      .map((n) => n.trim())
      .filter((n) => n && !known.has(key(n)) && known.add(key(n)));
    return added.length
      ? this.host.with({ aliases: [...this.data.aliases, ...added] })
      : this.unchanged();
  }

  remove(alias: string): Self {
    return this.host.with({ aliases: filterKept(this.data.aliases, (a) => a !== alias) });
  }
}
