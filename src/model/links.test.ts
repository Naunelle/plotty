import { expect, test } from "vite-plus/test";
import { extractLinks, linkLabel } from "./links.ts";

test("finds each web address once, without the punctuation after it", () => {
  expect(
    extractLinks("See https://a.example/x, (http://b.example) and https://a.example/x."),
  ).toEqual(["https://a.example/x", "http://b.example"]);
  expect(extractLinks("ftp://a.example https://[bad")).toEqual([]);
  expect(extractLinks(null)).toEqual([]);
});

test("a label is the site and the path, cut short", () => {
  expect(linkLabel("https://www.a.example/")).toBe("a.example");
  expect(linkLabel("https://a.example/one?q=1")).toBe("a.example/one");
  expect(linkLabel(`https://a.example/${"x".repeat(50)}`)).toBe(`a.example/${"x".repeat(26)}...`);
  expect(linkLabel("not an address")).toBe("not an address");
});
