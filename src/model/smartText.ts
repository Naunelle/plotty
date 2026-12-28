/* Curly quotes, dashes and ellipses in place of what was typed. */

/** What to put in the text, and how many characters before the cursor it replaces. */
export interface SmartText {
  replaces: number;
  text: string;
}

const OPENS_AFTER = /[\s([{—–“‘/]$/;

const quote = (open: string, close: string) => (before: string) => ({
  replaces: 0,
  text: !before || OPENS_AFTER.test(before) ? open : close,
});

/** Joins characters that were just typed into one. */
const joined = (typed: string, text: string) => (before: string) =>
  before.endsWith(typed) ? { replaces: typed.length, text } : null;

const RULES: Record<string, (before: string) => SmartText | null> = {
  '"': quote("“", "”"),
  "'": quote("‘", "’"),
  "-": joined("-", "—"),
  ".": joined("..", "…"),
};

/** What to write for a typed character, after the text before it in the paragraph. Null leaves it as it is. */
export const smartText = (before: string, typed: string): SmartText | null =>
  Object.hasOwn(RULES, typed) ? RULES[typed](before) : null;
