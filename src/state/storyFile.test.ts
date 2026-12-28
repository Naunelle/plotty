import { expect, test } from "vite-plus/test";
import { StoryFile, fileNameFor } from "./storyFile.ts";

test("a story differs from its file until they match again", () => {
  const file = new StoryFile("one");
  expect([file.name, file.differsFrom("one"), file.differsFrom("two")]).toEqual([
    null,
    false,
    true,
  ]);
  file.match("two", "two.md");
  expect([file.name, file.differsFrom("two")]).toEqual(["two.md", false]);
});

test("fileNameFor leaves out what file names can't have", () => {
  expect(fileNameFor('  Zoë: a/b\\c*?"<>|  tale \n')).toBe("Zoë abc tale.md");
  expect(fileNameFor("???")).toBe("story-plot.md");
  expect(fileNameFor(undefined)).toBe("story-plot.md");
});
