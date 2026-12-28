// @vitest-environment jsdom
import { expect, test } from "vite-plus/test";
import { forPage, fromPage, pastedForPage } from "./pageHtml.ts";

test.each([
  ["plain text gets paragraphs", "a\nb\n\nc", "<p>a<br>b</p><p>c</p>"],
  ["nothing stays nothing", null, ""],
  [
    "a list inside a list goes to the item above",
    "<ul><li>a</li><ul><li>b</li><ol><li>c</li></ol></ul></ul>",
    "<ul><li>a<ul><li>b<ol><li>c</li></ol></li></ul></li></ul>",
  ],
  [
    "a list with no item above is lifted",
    "<ul><ul><li>a</li></ul><li>b</li></ul>",
    "<ul><li>a</li><li>b</li></ul>",
  ],
  ["space between paragraphs goes", "<p>a</p>\n<p>b</p> ", "<p>a</p><p>b</p>"],
  [
    "space between list items goes",
    "<ul> <li>a</li> <li>b</li></ul>",
    "<ul><li>a</li><li>b</li></ul>",
  ],
  ["space between words stays", "<b>a</b> <i>b</i>", "<b>a</b> <i>b</i>"],
  ["an empty line isn't two", "<p>a</p><p><br></p><p>b</p>", "<p>a</p><p></p><p>b</p>"],
  ["a break within a line stays", "<p>a<br>b<br></p>", "<p>a<br>b</p>"],
  ["harmful tags go", '<p>a<img src=x onerror="x()"></p>', "<p>a</p>"],
])("for the page, %s", (_, draft, html) => {
  expect(forPage(draft)).toBe(html);
});

test("pasted text keeps its formatting, but no notes, highlights or harmful tags", () => {
  const pasted =
    '<h1>T</h1><p>1 &lt; 2 <mark data-n="n">a</mark><span style="background:#ff0">b</span></p><script>x()</script>';
  expect(pastedForPage(pasted)).toBe("<p><b>T</b></p><p>1 &lt; 2 ab</p>");
  expect(pastedForPage("1 &lt; 2")).toBe("1 &lt; 2");
});

test("an empty paragraph is saved with its line", () => {
  expect(fromPage("<p>a</p><p></p><p>b</p>")).toBe("<p>a</p><p><br></p><p>b</p>");
});

test("two paragraphs in a list item are saved as two lines", () => {
  expect(fromPage("<ul><li><p>a</p><p>b</p><ul><li><p>c</p></li></ul></li></ul>")).toBe(
    "<ul><li>a<br>b<ul><li>c</li></ul></li></ul>",
  );
});

test("a page without words is saved as nothing", () => {
  expect(fromPage("<p></p><p></p>")).toBe("");
});

test.each([
  "<p>a <b>b <i>c</i></b><u>d</u></p>",
  '<p><mark data-n="n1">a <b>b</b></mark></p>',
  '<ul><li>a<ol><li>b</li></ol></li></ul><p><span style="color:#b3261e">c</span></p>',
])("what the page holds is saved as it is: %s", (draft) => {
  expect(fromPage(forPage(draft))).toBe(draft);
});
