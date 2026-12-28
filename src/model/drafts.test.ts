import { expect, test } from "vite-plus/test";
import {
  draftPieces,
  draftToHtml,
  draftToText,
  draftWords,
  escHtml,
  hasMark,
  isHtmlDraft,
  mapDraftText,
  orderNotesByText,
  withoutMark,
  withWords,
} from "./drafts.ts";

test("isHtmlDraft looks for the editor's own tags", () => {
  expect(isHtmlDraft("<p>x</p>")).toBe(true);
  expect(isHtmlDraft("a <br/> b")).toBe(true);
  expect(isHtmlDraft("1 < 2 and <img>")).toBe(false);
  expect(isHtmlDraft(null)).toBe(false);
});

test("draftToText removes tags and decodes characters", () => {
  expect(draftToText("<p>a &lt;b&gt; &amp;&nbsp;c</p><p>d</p>")).toBe("a <b> & c d ");
  expect(draftToText("plain &amp; <x>")).toBe("plain &amp; <x>");
  expect(draftToText(undefined)).toBe("");
});

test("draftWords counts words, not tags", () => {
  expect(draftWords("<p>one <b>two</b></p><p>three</p>")).toBe(3);
  expect(draftWords("<p> </p>")).toBe(0);
  expect(draftWords(null)).toBe(0);
});

test("escHtml", () => {
  expect(escHtml("<a & b>")).toBe("&lt;a &amp; b&gt;");
  expect(escHtml(null)).toBe("");
});

test("draftToHtml makes paragraphs from plain text and leaves HTML alone", () => {
  expect(draftToHtml("a & b\nc\n\nd")).toBe("<p>a &amp; b<br>c</p><p>d</p>");
  expect(draftToHtml("<p>x</p>")).toBe("<p>x</p>");
  expect(draftToHtml("")).toBe("");
});

test("mapDraftText changes only the text between tags", () => {
  const upper = (s: string) => s.toUpperCase();
  expect(mapDraftText("<p>a &lt;&amp;&gt;&nbsp;b</p>", upper)).toBe("<p>A &lt;&amp;&gt; B</p>");
  expect(mapDraftText("plain", upper)).toBe("PLAIN");
  expect(mapDraftText("", upper)).toBe("");
});

test("orderNotesByText follows the marks in the text, with unmarked notes last", () => {
  const note = (id: string) => ({ id, text: "", thread: "", quote: "" });
  const draft = '<p><mark data-n="b">x</mark> <mark data-n="a">y</mark></p>';
  const notes = [note("lost 1"), note("a"), note("lost 2"), note("b")];
  expect(orderNotesByText(notes, draft).map((n) => n.id)).toEqual(["b", "a", "lost 1", "lost 2"]);
  expect(orderNotesByText([note("a"), note("b")], null).map((n) => n.id)).toEqual(["a", "b"]);
  expect(orderNotesByText(null, draft)).toEqual([]);
});

test("withoutMark takes off one highlight, also around or inside another", () => {
  const draft = 'a <mark data-n="n1">b <mark data-n="n2">c</mark> d</mark> e';
  expect(withoutMark(draft, "n1")).toBe('a b <mark data-n="n2">c</mark> d e');
  expect(withoutMark(draft, "n2")).toBe('a <mark data-n="n1">b c d</mark> e');
  expect(withoutMark(draft, "n3")).toBe(draft);
  expect(hasMark(draft, "n2")).toBe(true);
  expect(hasMark(draft, "n3")).toBe(false);
  expect(hasMark(undefined, "n1")).toBe(false);
});

test("draftPieces gives the text between tags, with a space where a line ends", () => {
  expect(draftPieces("a < b")).toEqual({ whole: "a < b", pieces: [{ text: "a < b", at: 0 }] });
  expect(draftPieces("<p>a<b>b</b> &amp;</p><ul><li>c</li><li>d<br>e</li></ul>")).toEqual({
    whole: "ab & c d e ",
    pieces: [
      { text: "a", at: 0 },
      { text: "b", at: 1 },
      { text: " &", at: 2 },
      { text: "c", at: 5 },
      { text: "d", at: 7 },
      { text: "e", at: 9 },
    ],
  });
});

test("withWords adds words after plain text, or as a paragraph after formatted text", () => {
  expect(withWords("Rain", "Fog")).toBe("Rain\nFog");
  expect(withWords("", "Fog")).toBe("Fog");
  expect(withWords("Rain", "")).toBe("Rain");
  expect(withWords("<p><b>Rain</b></p>", "Fog\nat night")).toBe(
    "<p><b>Rain</b></p><p>Fog<br>at night</p>",
  );
});

test("withWords never reads the words as HTML", () => {
  expect(withWords("Rain & wind", "a <b> tag")).toBe(
    "<p>Rain &amp; wind</p><p>a &lt;b&gt; tag</p>",
  );
});
