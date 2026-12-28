/* What the page for a scene's text can hold. It matches what sanitize.ts keeps. */
import { Mark } from "@tiptap/core";
import { Bold } from "@tiptap/extension-bold";
import { Document } from "@tiptap/extension-document";
import { HardBreak } from "@tiptap/extension-hard-break";
import { Italic } from "@tiptap/extension-italic";
import { BulletList, ListItem, ListKeymap, OrderedList } from "@tiptap/extension-list";
import { Paragraph } from "@tiptap/extension-paragraph";
import { Text } from "@tiptap/extension-text";
import { BackgroundColor, Color, TextStyle } from "@tiptap/extension-text-style";
import { Underline } from "@tiptap/extension-underline";
import { UndoRedo } from "@tiptap/extensions";
import { PASSAGE_MARK } from "./passages.ts";

/** The words that a note is about. It goes around all other formatting, which would split it otherwise. */
const PassageNote = Mark.create({
  name: PASSAGE_MARK,
  priority: 1000,
  inclusive: false,
  excludes: "",
  addAttributes: () => ({
    id: {
      parseHTML: (element) => element.dataset.n,
      renderHTML: ({ id }) => ({ "data-n": String(id) }),
    },
  }),
  parseHTML: () => [{ tag: "mark[data-n]" }],
  renderHTML: ({ HTMLAttributes }) => ["mark", HTMLAttributes, 0],
});

/** Tab moves an item in and out. Even when it can't, Tab stays in the list, but not in other text. */
const Item = ListItem.extend({
  addKeyboardShortcuts() {
    const { editor, name } = this;
    return {
      ...this.parent?.(),
      Tab: () => editor.commands.sinkListItem(name) || editor.isActive(name),
      "Shift-Tab": () => editor.commands.liftListItem(name) || editor.isActive(name),
    };
  },
});

export const PAGE_EXTENSIONS = [
  Document,
  Paragraph,
  Text,
  HardBreak,
  PassageNote,
  Bold,
  Italic,
  Underline,
  TextStyle,
  Color,
  BackgroundColor,
  BulletList,
  OrderedList,
  Item,
  ListKeymap,
  UndoRedo,
];
