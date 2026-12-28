import { expect, test } from "vite-plus/test";
import { card } from "../../testing/stories.ts";
import { Scene } from "../scene.ts";

test("write keeps the word count in step with the text", () => {
  expect(new Scene(card()).draft.write("two words").data).toMatchObject({
    draft: "two words",
    words: 2,
  });
  expect(new Scene(card({ draft: "old", words: 1 })).draft.write("").data).toMatchObject({
    draft: "",
    words: null,
  });
});

test("write keeps a count typed by hand when there was never any text", () => {
  expect(new Scene(card({ words: 900 })).draft.write("").data).toMatchObject({
    draft: "",
    words: 900,
  });
});

test("revise changes the words between tags and counts again", () => {
  const scene = new Scene(card({ draft: "<p>one</p>", words: 1 }));
  expect(scene.draft.revise(() => "one two").data).toMatchObject({
    draft: "<p>one two</p>",
    words: 2,
  });
  expect(scene.draft.revise((text) => text)).toBe(scene);
  const empty = new Scene(card());
  expect(empty.draft.revise(() => "x")).toBe(empty);
});

test("unmark takes a note's highlight off its words", () => {
  const scene = new Scene(card({ draft: '<p>a <mark data-n="n1">b</mark></p>', words: 2 }));
  expect(scene.draft.unmark("n1").data).toMatchObject({ draft: "<p>a b</p>", words: 2 });
  expect(scene.draft.unmark("?")).toBe(scene);
});

test("isCounted is true only for a text with words", () => {
  expect(new Scene(card({ draft: "<p>One</p>" })).draft.isCounted()).toBe(true);
  expect(new Scene(card({ draft: "<p> </p>", words: 5 })).draft.isCounted()).toBe(false);
  expect(new Scene(card({ words: 5 })).draft.isCounted()).toBe(false);
});
