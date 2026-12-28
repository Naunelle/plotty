/*
 * How text is kept on one line of a story file. Files say which version wrote
 * them. Version 2 escapes backslashes, line breaks and "|" so that every name
 * survives. Files without a version predate that and are read by the original
 * rules, where only "\n" is special and plain values have no escaping at all.
 */
type Text = string | null | undefined;

export const FORMAT_VERSION = 2;

/** The reading rules of one version. */
export interface Escaping {
  text(value: Text): string;
  /** Values that version 1 stored with no escaping. */
  plain(value: string): string;
}

const ESCAPES: Record<string, string> = {
  "\\": "\\\\",
  "\n": "\\n",
  "\r": "\\r",
  "\u2028": "\\L",
  "\u2029": "\\P",
  "|": "\\p",
};
const UNESCAPES: Record<string, string> = Object.fromEntries(
  Object.entries(ESCAPES).map(([raw, escaped]) => [escaped, raw]),
);

/** Escapes a value that has a line to itself. */
export function esc(s: Text): string {
  return (s || "").replace(/[\\\n\r\u2028\u2029]/g, (c) => ESCAPES[c]);
}

/** Escapes a value that shares its line with others, separated by "|". */
export function escField(s: Text): string {
  return esc(s).replace(/\|/g, ESCAPES["|"]);
}

export const ORIGINAL: Escaping = {
  text: (s) => (s || "").replace(/\\n/g, "\n"),
  plain: (s) => s,
};

const unescape = (s: Text): string => (s || "").replace(/\\[\\nrLPp]/g, (c) => UNESCAPES[c]);

const CURRENT: Escaping = { text: unescape, plain: unescape };

export function escapingOf(version: number): Escaping {
  return version >= 2 ? CURRENT : ORIGINAL;
}

/** Some fields are URL-encoded instead. */
export function encode(s: Text): string {
  return encodeURIComponent(s || "");
}

export function decode(s: Text): string {
  try {
    return decodeURIComponent(s || "");
  } catch {
    return s || "";
  }
}

export function splitFields(value: string): string[] {
  return value.split("|").map((s) => s.trim());
}
