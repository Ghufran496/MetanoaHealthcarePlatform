import { InputRule } from "@tiptap/core";
import { Color } from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import TiptapImage from "@tiptap/extension-image";
import TiptapLink from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TaskItem } from "@tiptap/extension-task-item";
import { TaskList } from "@tiptap/extension-task-list";
import TextStyle from "@tiptap/extension-text-style";
import TiptapUnderline from "@tiptap/extension-underline";
import StarterKit from "@tiptap/starter-kit";
// import { Markdown } from "tiptap-markdown";


import CharacterCount from "@tiptap/extension-character-count";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import Youtube from "@tiptap/extension-youtube";
import GlobalDragHandle from "tiptap-extension-global-drag-handle";

const PlaceholderExtension = Placeholder.configure({
  placeholder: ({ node, pos, editor }) => {
    if (node.type.name === "shortAnswer") {
      return "";
    }
    if (node.type.name === "heading") {
      return `Heading ${node.attrs.level}`;
    }
    if (node.type.name === "taskItem") {
      return "Task item";
    }
    if (node.type.name === "paragraph") {
      // Check if this paragraph is inside a task item
      const $pos = editor.state.doc.resolve(pos);
      if ($pos.parent && $pos.parent.type.name === "taskItem") {
        return "Task item";
      }
    }
    return "Press '/' for commands";
  },
  includeChildren: true,
  showOnlyWhenEditable: true,
});

const HighlightExtension = Highlight.configure({
  multicolor: true,
});

// const MarkdownExtension = Markdown.configure({
//   html: false,
//   transformCopiedText: true,
// });

const Horizontal = HorizontalRule.extend({
  addInputRules() {
    return [
      new InputRule({
        find: /^(?:---|—-|___\s|\*\*\*\s)$/u,
        handler: ({ state, range }) => {
          const attributes = {};

          const { tr } = state;
          const start = range.from;
          const end = range.to;

          tr.insert(start - 1, this.type.create(attributes)).delete(tr.mapping.map(start), tr.mapping.map(end));
        },
      }),
    ];
  },
});

export * from "./slash-command";
export {
  CodeBlockLowlight,
  Horizontal as HorizontalRule,
  InputRule,
  PlaceholderExtension as Placeholder,
  StarterKit,
  TaskItem,
  TaskList,
  TiptapImage,
  TiptapUnderline,
  // MarkdownExtension,
  TextStyle,
  Color,
  HighlightExtension,
  TiptapLink,
  Youtube,
  CharacterCount,
  GlobalDragHandle,
};
