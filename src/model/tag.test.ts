import { expect, test } from "vite-plus/test";
import { Tag, tagKey } from "./tag.ts";

const tom = new Tag({
  id: "1",
  name: "Tom",
  type: "",
  colour: "",
  aliases: ["Old Tom"],
  extra: [],
});

test("tagKey ignores case and outer spaces", () => {
  expect(tagKey("  ZoË ")).toBe("zoë");
  expect(tagKey(null)).toBe("");
});

test("a tag's names: all, add and remove", () => {
  expect(tom.names.all()).toEqual(["Tom", "Old Tom"]);
  expect(tom.names.add(" Tommy ", "TOM", "tommy", "").data.aliases).toEqual(["Old Tom", "Tommy"]);
  expect(tom.names.add("old tom")).toBe(tom);
  expect(tom.names.remove("Old Tom").data.aliases).toEqual([]);
  expect(tom.names.remove("?")).toBe(tom);
});
