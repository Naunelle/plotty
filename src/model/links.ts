/* Web addresses in notes. */

const parsed = (address: string): URL | null => (URL.canParse(address) ? new URL(address) : null);

/** The web addresses in a text, each one once. */
export function extractLinks(text: string | null | undefined): string[] {
  const found = (text || "").match(/https?:\/\/[^\s<>"')\]]+/gi) ?? [];
  const addresses = found.map((raw) => raw.replace(/[.,;:!?]+$/, ""));
  return [...new Set(addresses)].filter((address) => parsed(address));
}

/** A short name for a web address. */
export function linkLabel(address: string): string {
  const url = parsed(address);
  const path = url && url.pathname.length > 1 ? url.pathname : "";
  const label = url ? url.hostname.replace(/^www\./, "") + path : address;
  return label.length > 38 ? label.slice(0, 36) + "..." : label;
}
