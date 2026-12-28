import { createDocument, type EditorOptions } from "@tiptap/core";
import { useEditor, type Editor } from "@tiptap/react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { SmartText } from "../model/smartText.ts";
import { forPage, fromPage, pastedForPage } from "../storage/pageHtml.ts";
import { richTextProps } from "./commands.ts";
import { PAGE_EXTENSIONS } from "./pageExtensions.ts";
import { passageDecorations, type PassageLooks } from "./passages.ts";

/** What to write in place of a typed character, after the text before it. Null writes it as it is. */
export type TypingRule = (before: string, typed: string) => SmartText | null;

interface PageOptions {
  label: string;
  value: string;
  onChange: (html: string) => void;
  onType: TypingRule;
  passages: PassageLooks;
}

const PARSING = { preserveWhitespace: "full" } as const;

/**
 * Shows text that was changed somewhere else, such as by Undo. Only the part that
 * differs is replaced, so the cursor stays where it was. The page's own undo skips it.
 */
function show(editor: Editor, html: string): void {
  const { state, view, schema } = editor;
  const next = createDocument(html, schema, PARSING).content;
  const now = state.doc.content;
  const start = now.findDiffStart(next);
  const end = now.findDiffEnd(next);
  if (start === null || !end) return;
  // Repeated letters can make the ends run past the start.
  const overlap = Math.max(0, start - Math.min(end.a, end.b));
  const partly = state.tr.replace(
    start,
    end.a + overlap,
    createDocument(html, schema, PARSING).slice(start, end.b + overlap),
  );
  const change = partly.doc.content.eq(next) ? partly : state.tr.replaceWith(0, now.size, next);
  view.dispatch(change.setMeta("addToHistory", false).setMeta("preventUpdate", true));
}

/** The editor for a scene's text. Give the component that uses it the scene's id as its key. */
export function usePage({ label, value, onChange, onType, passages }: PageOptions): Editor {
  const [content] = useState(() => forPage(value));
  /** What the page holds, so that its own changes don't come back and move the cursor. */
  const held = useRef(value);

  const editorProps = useMemo<EditorOptions["editorProps"]>(
    () => ({
      attributes: {
        ...richTextProps,
        "aria-label": label,
        "aria-multiline": "true",
        spellcheck: "true",
      },
      decorations: ({ doc }) => passageDecorations(doc, passages),
      transformPastedHTML: pastedForPage,
      handleTextInput: (view, from, to, typed) => {
        const { parent, parentOffset } = view.state.doc.resolve(from);
        const smart = onType(parent.textBetween(0, parentOffset, null, " "), typed);
        if (!smart) return false;
        view.dispatch(view.state.tr.insertText(smart.text, from - smart.replaces, to));
        return true;
      },
    }),
    [label, onType, passages],
  );

  const editor = useEditor({
    extensions: PAGE_EXTENSIONS,
    content,
    parseOptions: PARSING,
    editorProps,
    // Otherwise "1. " would start a list by itself.
    enableInputRules: false,
    enablePasteRules: false,
    onUpdate: (update) => {
      const html = fromPage(update.editor.getHTML());
      if (html === held.current) return;
      held.current = html;
      onChange(html);
    },
  });

  useEffect(() => {
    if (held.current === value) return;
    held.current = value;
    show(editor, forPage(value));
  }, [editor, value]);

  return editor;
}
