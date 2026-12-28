/* Reading stored JSON without trusting its shape. */

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

export function parseJson(text: string): unknown {
  return JSON.parse(text);
}

/** Text from a stored value. Anything that isn't text or a number counts as empty. */
export function textOf(v: unknown): string {
  return typeof v === "string" ? v : typeof v === "number" && v ? String(v) : "";
}
