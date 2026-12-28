import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { stickersFromMd, stickersOf, stickersToMd } from "./stickers.ts";

test("stickersOf is empty for a scene without stickers", () => {
  expect(stickersOf(card({ stickers: [{ k: "q" }] }))).toEqual([{ k: "q" }]);
  expect(stickersOf(card())).toEqual([]);
  expect(stickersOf(null)).toEqual([]);
});

test("stickers are saved as a short list", () => {
  const list = [{ k: "q" }, { k: "t", l: "ask, again: ok" }];
  expect(stickersToMd(list)).toBe("q,t:ask%2C%20again%3A%20ok");
  expect(stickersFromMd(stickersToMd(list))).toEqual(list);
});

test("stickersFromMd drops unknown kinds and keeps a label it can't decode", () => {
  expect(stickersFromMd("zz, q ,,t:50%")).toEqual([{ k: "q" }, { k: "t", l: "50%" }]);
});
