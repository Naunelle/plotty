import { expect, test } from "vite-plus/test";
import { anyText } from "../../testing/matchers.ts";
import { card } from "../../testing/stories.ts";
import { Scene } from "../scene.ts";
import { inThread, linkTo } from "./taggable.ts";

const link = { id: "a", type: "TagLink", tagId: "t1" };
const thread = { id: "b", type: "Thread", note: "Tide" };
const scene = new Scene(card({ tags: [link, thread] }));

test("linkTo and inThread tell the kinds of tag apart", () => {
  expect([link, thread].map(linkTo("t1"))).toEqual([true, false]);
  expect([link, thread].map(inThread("Tide"))).toEqual([false, true]);
  expect(inThread("")({ id: "c", type: "Thread" })).toBe(true);
});

test("has, add, remove and change", () => {
  expect(scene.tags.has(linkTo("t1"))).toBe(true);
  expect(scene.tags.has(linkTo("t2"))).toBe(false);
  expect(scene.tags.add({ type: "Mood" }).data.tags[2]).toEqual({ id: anyText, type: "Mood" });
  expect(scene.tags.remove(linkTo("t1")).data.tags).toEqual([thread]);
  expect(scene.tags.change(inThread("Tide"), (t) => ({ ...t, role: "step" })).data.tags).toEqual([
    link,
    { ...thread, role: "step" },
  ]);
});

test("nothing to change gives the same scene", () => {
  expect(scene.tags.remove(linkTo("?"))).toBe(scene);
  expect(scene.tags.change(linkTo("?"), (t) => ({ ...t }))).toBe(scene);
});
