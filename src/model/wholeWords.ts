/** Matches any of these words or phrases, longest first, but never inside a longer word. */
export function wholeWords(words: string[], flags = "giu"): RegExp {
  const options = words
    .toSorted((a, b) => b.length - a.length)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`(?<![\\p{L}\\p{N}_])(?:${options.join("|")})(?![\\p{L}\\p{N}_])`, flags);
}
