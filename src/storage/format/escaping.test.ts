import { expect, test } from "vite-plus/test";
import {
  FORMAT_VERSION,
  ORIGINAL,
  decode,
  encode,
  esc,
  escField,
  escapingOf,
  splitFields,
} from "./escaping.ts";

const awkward = "C:\\new | a\r\nb\u2028c\u2029d";

test("esc keeps a value on one line, and escField also keeps it out of other fields", () => {
  expect(esc(awkward)).toBe("C:\\\\new | a\\r\\nb\\Lc\\Pd");
  expect(escField("a | b")).toBe("a \\p b");
  expect(esc(null)).toBe("");
});

test("the current rules undo the escaping exactly", () => {
  const now = escapingOf(FORMAT_VERSION);
  expect(now.text(escField(awkward))).toBe(awkward);
  expect(now.plain(esc(awkward))).toBe(awkward);
  expect(now.text(undefined)).toBe("");
});

test("the original rules know only line breaks, and only in text", () => {
  expect(escapingOf(1)).toBe(ORIGINAL);
  expect(ORIGINAL.text("a\\nb \\p")).toBe("a\nb \\p");
  expect(ORIGINAL.text(null)).toBe("");
  expect(ORIGINAL.plain("a\\nb")).toBe("a\\nb");
});

test("decode undoes encode, and leaves damaged text alone", () => {
  expect(encode("a | b, c")).toBe("a%20%7C%20b%2C%20c");
  expect(decode(encode("a | b, c"))).toBe("a | b, c");
  expect(decode("50%")).toBe("50%");
  expect([encode(null), decode(undefined)]).toEqual(["", ""]);
});

test("splitFields trims each field", () => {
  expect(splitFields("a |b| ")).toEqual(["a", "b", ""]);
});
