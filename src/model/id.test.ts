import { expect, test } from "vite-plus/test";
import { uid } from "./id.ts";

test("uid gives short ids that don't repeat", () => {
  const ids = Array.from({ length: 1000 }, uid);
  expect(new Set(ids).size).toBe(1000);
  expect(ids.every((id) => /^[a-z0-9]{5,12}$/.test(id))).toBe(true);
});
