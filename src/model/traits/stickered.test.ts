import { expect, test } from "vite-plus/test";
import { card } from "../../testing/stories.ts";
import { Scene } from "../scene.ts";
import type { Sticker } from "../types.ts";

const toggle = (stickers: Sticker[] | undefined, kind: string, label?: string) =>
  new Scene(card({ stickers })).stickers.toggle(kind, label).data.stickers;

test("toggle adds a sticker, or takes it off if it is there", () => {
  expect(toggle([{ k: "q" }], "f")).toEqual([{ k: "q" }, { k: "f" }]);
  expect(toggle([{ k: "q" }, { k: "f" }], "q")).toEqual([{ k: "f" }]);
});

test("toggle keeps a label only on a text sticker", () => {
  expect(toggle([], "t", " hello ")).toEqual([{ k: "t", l: "hello" }]);
  expect(toggle([], "t", "  ")).toEqual([{ k: "t" }]);
  expect(toggle([], "q", "hello")).toEqual([{ k: "q" }]);
});

test("toggle works on a scene that never had stickers", () => {
  expect(toggle(undefined, "q")).toEqual([{ k: "q" }]);
});

test("has, remove and clear", () => {
  const { stickers } = new Scene(card({ stickers: [{ k: "q" }, { k: "t", l: "hi" }] }));
  expect([stickers.has("t"), stickers.has("f")]).toEqual([true, false]);
  expect(stickers.remove("q").data.stickers).toEqual([{ k: "t", l: "hi" }]);
  expect(stickers.clear().data.stickers).toEqual([]);
});

test("removing what isn't there changes nothing", () => {
  const scene = new Scene(card());
  expect(scene.stickers.has("q")).toBe(false);
  expect(scene.stickers.remove("q")).toBe(scene);
  expect(scene.stickers.clear()).toBe(scene);
});
