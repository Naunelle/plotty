import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { stickerApply, stickersFromMd, stickersOf, stickersToMd } from "./stickers.ts";

test("stickersOf is empty for a scene without stickers", () => {
  expect(stickersOf(card({ stickers: [{ k: "q" }] }))).toEqual([{ k: "q" }]);
  expect(stickersOf(card())).toEqual([]);
  expect(stickersOf(null)).toEqual([]);
});

test("stickerApply adds a sticker, or takes it off if it is there", () => {
  expect(stickerApply([{ k: "q" }], "f")).toEqual([{ k: "q" }, { k: "f" }]);
  expect(stickerApply([{ k: "q" }, { k: "f" }], "q")).toEqual([{ k: "f" }]);
});

test("stickerApply keeps a label only on a text sticker", () => {
  expect(stickerApply([], "t", " hello ")).toEqual([{ k: "t", l: "hello" }]);
  expect(stickerApply([], "t", "  ")).toEqual([{ k: "t" }]);
  expect(stickerApply([], "q", "hello")).toEqual([{ k: "q" }]);
});

test("stickers are saved as a short list", () => {
  const list = [{ k: "q" }, { k: "t", l: "ask, again: ok" }];
  expect(stickersToMd(list)).toBe("q,t:ask%2C%20again%3A%20ok");
  expect(stickersFromMd(stickersToMd(list))).toEqual(list);
});

test("stickersFromMd drops unknown kinds and keeps a label it can't decode", () => {
  expect(stickersFromMd("zz, q ,,t:50%")).toEqual([{ k: "q" }, { k: "t", l: "50%" }]);
});
