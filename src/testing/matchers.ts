import { expect } from "vite-plus/test";

/** Matches any text, such as a random id. Typed so it can stand in for any field. */
export const anyText: unknown = expect.any(String);
