import type { StoreKind, Autosave } from "../model/types.ts";
import { isRecord, parseJson } from "./json.ts";

const STORE_KINDS: StoreKind[] = ["local", "session"];

export const AUTOSAVE_PREFIX = "storyshape:auto:";

export const AUTOSAVE_OFF_KEY = "storyshape:autosave-off";

export const AUTOSAVE_MODE_KEY = "storyshape:autosave-mode";

export function storeFor(kind: StoreKind): Storage | null {
  try {
    return kind === "session" ? sessionStorage : localStorage;
  } catch {
    return null;
  }
}

export function listAutosaves(): Autosave[] {
  const out: Autosave[] = [];
  STORE_KINDS.forEach((kind) => {
    const st = storeFor(kind);
    if (!st) return;
    try {
      for (let i = 0; i < st.length; i++) {
        const k = st.key(i);
        if (k && k.startsWith(AUTOSAVE_PREFIX)) {
          try {
            const v = parseJson(st.getItem(k) ?? "null");
            if (isRecord(v) && typeof v.md === "string" && v.md)
              out.push({
                key: k,
                kind,
                md: v.md,
                title: typeof v.title === "string" ? v.title : "",
                savedAt: typeof v.savedAt === "number" ? v.savedAt : 0,
              });
          } catch {}
        }
      }
    } catch {}
  });
  return out.sort((a, b) => b.savedAt - a.savedAt);
}

export function readAutosaves(): Autosave[] {
  const seen = new Set<string>();
  return listAutosaves().filter((it) => !seen.has(it.title) && seen.add(it.title));
}

export function writeAutosave(title: string | undefined, md: string, mode: string): void {
  const kind = mode === "session" ? "session" : "local";
  const st = storeFor(kind);
  if (!st) throw new Error("storage unavailable");
  st.setItem(
    AUTOSAVE_PREFIX + (title || "Untitled"),
    JSON.stringify({ md, title: title || "", savedAt: Date.now() }),
  );
  listAutosaves()
    .filter((it) => it.kind === kind)
    .slice(8)
    .forEach((it) => {
      try {
        st.removeItem(it.key);
      } catch {}
    });
}

export function dropAutosaveKey(key: string): void {
  STORE_KINDS.forEach((kind) => {
    const st = storeFor(kind);
    try {
      if (st) st.removeItem(key);
    } catch {}
  });
}

export function clearAutosaves(): void {
  listAutosaves().forEach((it) => {
    try {
      storeFor(it.kind)?.removeItem(it.key);
    } catch {}
  });
}
