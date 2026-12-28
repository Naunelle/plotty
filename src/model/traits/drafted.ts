/* Something with written text and a word count. */
import { draftWords, mapDraftText, withoutMark } from "../drafts.ts";
import { Trait } from "../entity.ts";

interface HasDraft {
  draft?: string;
  words?: number | null;
}

export class Drafted<Self> extends Trait<HasDraft, Self> {
  /** Whether the word count comes from the text, so that typing one would not last. */
  isCounted(): boolean {
    return draftWords(this.data.draft) > 0;
  }

  /** Sets the text and counts it. A count typed by hand stays while there was never any text. */
  write(draft: string): Self {
    const words = draftWords(draft);
    if (words > 0) return this.host.with({ draft, words });
    return this.host.with(this.isCounted() ? { draft, words: null } : { draft });
  }

  private rewrite(change: (draft: string) => string): Self {
    const draft = this.data.draft ?? "";
    const next = change(draft);
    return next === draft ? this.unchanged() : this.write(next);
  }

  /** Changes the words between the tags. */
  revise(change: (text: string) => string): Self {
    return this.rewrite((draft) => mapDraftText(draft, change));
  }

  /** Takes a note's highlight off its words. */
  unmark(noteId: string): Self {
    return this.rewrite((draft) => withoutMark(draft, noteId));
  }
}
