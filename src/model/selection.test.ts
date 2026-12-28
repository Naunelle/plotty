import { expect, test } from "vite-plus/test";
import { NOTHING_SELECTED, clickSelection } from "./selection.ts";

const order = ["a", "b", "c", "d"];
const plain = { shiftKey: false, metaKey: false, ctrlKey: false };
const shift = { ...plain, shiftKey: true };
const ctrl = { ...plain, ctrlKey: true };

test("a click chooses one scene, and Ctrl adds or removes one", () => {
  const one = clickSelection(NOTHING_SELECTED, "b", plain, order);
  expect(one).toEqual({ ids: ["b"], anchor: "b" });
  const two = clickSelection(one, "d", ctrl, order);
  expect(two).toEqual({ ids: ["b", "d"], anchor: "d" });
  expect(clickSelection(two, "b", ctrl, order)).toEqual({ ids: ["d"], anchor: "b" });
});

test("Shift chooses a range, in either direction, from the same start", () => {
  const range = clickSelection({ ids: ["c"], anchor: "c" }, "a", shift, order);
  expect(range).toEqual({ ids: ["a", "b", "c"], anchor: "c" });
  expect(clickSelection(range, "d", shift, order).ids).toEqual(["c", "d"]);
});

test("Shift without a start is a plain click", () => {
  expect(clickSelection(NOTHING_SELECTED, "c", shift, order).ids).toEqual(["c"]);
  expect(clickSelection({ ids: [], anchor: "gone" }, "c", shift, order).ids).toEqual(["c"]);
});
