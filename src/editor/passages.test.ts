// @vitest-environment jsdom
import { createDocument, getSchema } from "@tiptap/core";
import { EditorState, TextSelection } from "@tiptap/pm/state";
import { EditorView } from "@tiptap/pm/view";
import { expect, test } from "vite-plus/test";
import { PAGE_EXTENSIONS } from "./pageExtensions.ts";
import { passageDecorations, selectedPassage, type PassageLook } from "./passages.ts";

const schema = getSchema(PAGE_EXTENSIONS);
const plain: PassageLook = { colour: null, isSelected: false, isDimmed: false };

function selected(html: string, from: number, to: number) {
  const doc = createDocument(html, schema);
  return selectedPassage(
    EditorState.create({ doc, selection: TextSelection.create(doc, from, to) }),
  );
}

test("a passage is some words of one paragraph", () => {
  expect(selected("<p>one two</p>", 4, 8)).toEqual({ from: 4, to: 8, quote: "two" });
  expect(selected("<p>one <b>two</b></p>", 1, 8)).toMatchObject({ quote: "one two" });
});

test("it says why there is no passage", () => {
  const nothing = { problem: "Highlight some text first" };
  expect(selected("<p>one two</p>", 4, 4)).toEqual(nothing);
  expect(selected("<p>one two</p>", 4, 5)).toEqual(nothing);
  expect(selected("<p>one</p><p>two</p>", 2, 7)).toEqual({
    problem: "Highlight within one paragraph",
  });
});

/** What the page shows for each piece of a highlight. */
const attributes = (html: string, looks: [string, PassageLook][]) => {
  const view = new EditorView(null, {
    state: EditorState.create({ doc: createDocument(html, schema) }),
    decorations: ({ doc }) => passageDecorations(doc, new Map(looks)),
  });
  return [...view.dom.querySelectorAll<HTMLElement>("[data-passage]")].map((piece) => ({
    ...Object.fromEntries(
      piece.getAttributeNames().map((name) => [name, piece.getAttribute(name)]),
    ),
    text: piece.textContent,
  }));
};

test("highlights are numbered in the order of the text, after their last piece", () => {
  const html =
    '<p><mark data-n="b">x <b>y</b></mark> <mark data-n="lost">?</mark></p><p><mark data-n="a">z</mark></p>';
  expect(
    attributes(html, [
      ["a", plain],
      ["gone", plain],
      ["b", plain],
    ]),
  ).toEqual([
    { "data-passage": "b", text: "x " },
    { "data-passage": "b", "data-number": "1", text: "y" },
    { "data-passage": "lost", text: "?" },
    { "data-passage": "a", "data-number": "2", text: "z" },
  ]);
});

test("a highlight shows its thread's colour, and whether it is selected or dimmed", () => {
  const html = '<p><mark data-n="a">x</mark><mark data-n="b">y</mark></p>';
  expect(
    attributes(html, [
      ["a", { ...plain, colour: "#112233", isSelected: true }],
      ["b", { ...plain, isDimmed: true }],
    ]),
  ).toMatchObject([
    { style: "--thread: #112233;", "data-selected": "true" },
    { "data-dimmed": "true" },
  ]);
});

test("a highlight inside another shows both", () => {
  const html = '<p><mark data-n="a">x <mark data-n="b">y</mark></mark></p>';
  expect(
    attributes(html, [
      ["a", plain],
      ["b", plain],
    ]).filter(({ text }) => text === "y"),
  ).toHaveLength(2);
});
