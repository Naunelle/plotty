// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vite-plus/test";
import { cleanNote, cleanPastedNote, pasteHtml, sanitizeDraftHtml } from "./sanitize.ts";

describe("sanitizeDraftHtml", () => {
  test.each([
    ["keeps the editor's own tags", "<p>a <b>b</b> <i>c</i> <u>d</u><br>e</p>", null],
    ["renames strong and em", "<p><strong>a</strong><em>b</em></p>", "<p><b>a</b><i>b</i></p>"],
    [
      "keeps lists",
      "<ul><li><p>a</p></li></ul><ol><li>b</li></ol>",
      "<ul><li>a</li></ul><ol><li>b</li></ol>",
    ],
    ["makes headings bold paragraphs", "<h2>T</h2><div>x</div>", "<p><b>T</b></p><p>x</p>"],
    ["doesn't nest paragraphs", "<div><p>a</p><p>b</p></div>", "<p>a</p><p>b</p>"],
    [
      "drops scripts, styles and unknown tags",
      "<style>p{}</style><script>x</script><a href='u'>t</a>",
      "t",
    ],
    ["escapes text", "<p>1 &lt; 2 &amp; 3</p>", null],
    ["turns line breaks and hard spaces into spaces", "<p>a\r\nb&nbsp;c</p>", "<p>a b c</p>"],
    [
      "reads bold, italic and underline from styles",
      '<span style="font-weight:700;font-style:italic;text-decoration:underline">x</span>',
      "<u><i><b>x</b></i></u>",
    ],
    [
      "lets a style switch bold and italic off",
      '<b style="font-weight:400">a</b><i style="font-style:normal">b</i>',
      "ab",
    ],
    ["reads font colours", '<font color="#F00">x</font>', '<span style="color:#ff0000">x</span>'],
    ["drops the standard text colour", '<span style="color:#333333">x</span>', "x"],
    [
      "keeps highlights but not white ones",
      '<span style="background:#ff0">a</span><span style="background-color:#fff">b</span>',
      '<span style="background-color:#ffff00">a</span>b',
    ],
    [
      "keeps note marks and cleans their ids",
      '<mark data-n="n1&quot;>">x</mark><mark>y</mark>',
      '<mark data-n="n1">x</mark>y',
    ],
    ["ignores comments", "a<!-- b -->c", "ac"],
    ["is empty when no text is left", "<p> <br></p>", ""],
  ])("%s", (_name, input, expected) => {
    expect(sanitizeDraftHtml(input)).toBe(expected ?? input);
  });

  test("takes nothing for an answer", () => {
    expect(sanitizeDraftHtml(null)).toBe("");
  });

  test("can leave out note marks and colours", () => {
    const html = '<mark data-n="n1">x</mark><span style="color:#ff0000;background:#ff0">y</span>';
    expect(sanitizeDraftHtml(html, false, false)).toBe("xy");
  });

  test("pasting drops highlights and colours too dark or too light to read", () => {
    const colour = (c: string) =>
      sanitizeDraftHtml(`<span style="color:${c};background:#ff0">x</span>`, true, true, true);
    expect(colour("#cc3300")).toBe('<span style="color:#cc3300">x</span>');
    expect(colour("#111111")).toBe("x");
    expect(colour("#fafafa")).toBe("x");
  });
});

describe("pasteHtml", () => {
  afterEach(() => vi.restoreAllMocks());

  test("leaves HTML without style sheets or classes alone", () => {
    expect(pasteHtml("<p style='color:red'>x</p>")).toBe("<p style='color:red'>x</p>");
    expect(pasteHtml("")).toBe("");
  });

  test("writes the styles that classes gave onto each element", () => {
    const html =
      "<style>.b{font-weight:700}.i{font-style:italic}.u{text-decoration:underline}.c{color:#ff0000}</style>" +
      '<p><span class="b">b</span><span class="i">i</span><span class="u">u</span><span class="c">c</span></p>';
    const out = sanitizeDraftHtml(pasteHtml(html), true, true, true);
    expect(out).toBe('<p><b>b</b><i>i</i><u>u</u><span style="color:#ff0000">c</span></p>');
    expect(document.querySelector("iframe")).toBeNull();
  });

  test("a class can switch a tag's own style off", () => {
    const html =
      '<style>.n{font-weight:400;font-style:normal}</style><p><b class="n">a</b><i class="n">b</i></p>';
    expect(sanitizeDraftHtml(pasteHtml(html), true, true, true)).toBe("<p>ab</p>");
  });

  test("never loads or runs anything from the pasted page", () => {
    const out = pasteHtml(
      '<p class="x" onclick="go()">a<img src="http://x.test/i.png"><script src="x"></script></p>',
    );
    expect(out).not.toMatch(/onclick|<img|<script|x\.test/);
  });

  test("isn't fooled by tags hidden inside other tags", () => {
    const out = pasteHtml('<p class="x">a<im<img>g src="http://x.test/i.png" onerror="go()">b</p>');
    const page = new DOMParser().parseFromString(out, "text/html");
    expect(page.querySelector("img, [onerror]")).toBeNull();
  });

  test("gives the HTML back unchanged when the page can't be built", () => {
    vi.spyOn(document, "createElement").mockImplementation(() => {
      throw new Error("no");
    });
    expect(pasteHtml('<p class="x">a</p>')).toBe('<p class="x">a</p>');
  });
});

test("a note keeps its formatting and colours, but no marks", () => {
  expect(cleanNote('<p><mark data-n="n1">a</mark> <b>b</b><script>x</script></p>')).toBe(
    "<p>a <b>b</b></p>",
  );
  expect(cleanNote('<p><span style="color:#fafafa">pale</span></p>')).toContain("#fafafa");
});

test("something pasted into a note loses colours that are hard to read", () => {
  expect(cleanPastedNote('<p><span style="color:#fafafa">pale</span></p>')).toBe("<p>pale</p>");
});
