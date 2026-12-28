import { expect, test } from "vite-plus/test";
import { Chapter } from "./chapter.ts";
import { Part } from "./part.ts";

test("a chapter can be renamed", () => {
  const chapter = new Chapter({ id: "1", title: "Old" });
  expect(chapter.title.rename("New").data).toEqual({ id: "1", title: "New" });
  expect(chapter.title.rename("Old")).toBe(chapter);
});

test("a part has a name and a group of chapters", () => {
  const part = new Part({ id: "p", name: "One", chapterIds: ["a"] });
  expect(part.name.rename("Two").data.name).toBe("Two");
  expect(part.chapters.isEmpty()).toBe(false);
  expect(part.chapters.remove("a").chapters.isEmpty()).toBe(true);
  expect(part.chapters.remove("?")).toBe(part);
});
