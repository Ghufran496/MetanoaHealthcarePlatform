import {
  TiptapImage,
  TiptapLink,
  // TaskList,
  // TaskItem,
  HorizontalRule,
  StarterKit,
  AIHighlight,
  GlobalDragHandle,

  CharacterCount,
  // CodeBlockLowlight,
  Color,
  HighlightExtension,
  TextStyle,
  TiptapUnderline,
  Twitter,
  Youtube,
} from "novel";
import { LabelElement } from "./label";
import { UnifiedFormField } from "./unified-form-field";
import { UnifiedAnswerField } from "./unified-answer-field";
import { DatePicker } from "./date-picker";
import { UploadImagesPlugin } from "novel";
import { CustomPlaceholder } from "../components/custom-placeholder";

import { cx } from "class-variance-authority";

const aiHighlight = AIHighlight;
const placeholder = CustomPlaceholder.configure({
  placeholder: "Type / to insert blocks and start building your form...",
  includeChildren: false,
  showOnlyCurrent: true,
  showOnlyWhenEditable: true,
  emptyEditorClass: 'is-editor-empty',
  emptyNodeClass: 'is-empty',
});

const tiptapLink = TiptapLink.configure({
  HTMLAttributes: {
    class: cx(
      "text-muted-foreground underline underline-offset-[3px] hover:text-primary transition-colors cursor-pointer"
    ),
  },
});

const tiptapImage = TiptapImage.extend({
  addProseMirrorPlugins() {
    return [
      UploadImagesPlugin({
        imageClass: cx("opacity-40 rounded-lg border border-stone-200"),
      }),
    ];
  },
}).configure({
  allowBase64: true,
  HTMLAttributes: {
    class: cx("rounded-lg border border-muted"),
  },
});

// const taskList = TaskList.configure({
//   HTMLAttributes: {
//     class: cx("not-prose pl-2 "),
//   },
// });
// const taskItem = TaskItem.configure({
//   HTMLAttributes: {
//     class: cx("flex gap-2 items-start my-4"),
//   },
//   nested: true,
// });

const horizontalRule = HorizontalRule.configure({
  HTMLAttributes: {
    class: cx("mt-4 mb-6 border-t border-muted-foreground"),
  },
});

const starterKit = StarterKit.configure({
  bulletList: {
    HTMLAttributes: {
      class: cx("list-disc list-outside leading-3 -mt-2"),
    },
  },
  orderedList: {
    HTMLAttributes: {
      class: cx("list-decimal list-outside leading-3 -mt-2"),
    },
  },
  listItem: {
    HTMLAttributes: {
      class: cx("leading-normal -mb-2"),
    },
  },
  blockquote: {
    HTMLAttributes: {
      class: cx("border-l-4 border-primary"),
    },
  },
  codeBlock: {
    HTMLAttributes: {
      class: cx(
        "rounded-md bg-muted text-muted-foreground border p-5 font-mono font-medium"
      ),
    },
  },
  code: {
    HTMLAttributes: {
      class: cx("rounded-md bg-muted  px-1.5 py-1 font-mono font-medium"),
      spellcheck: "false",
    },
  },
  horizontalRule: false,
  dropcursor: {
    color: "#DBEAFE",
    width: 4,
  },
  gapcursor: false,
});

//
const characterCount = CharacterCount.configure();



const youtube = Youtube.configure({
  HTMLAttributes: {
    class: cx("rounded-lg border border-muted"),
  },
  inline: false,
});

const twitter = Twitter.configure({
  HTMLAttributes: {
    class: cx("not-prose"),
  },
  inline: false,
});


export const defaultExtensions = [
  starterKit,
  placeholder,
  tiptapLink,
  tiptapImage,
  // taskList,
  // taskItem,
  horizontalRule,
  aiHighlight,
  GlobalDragHandle,
  // Form Control Extensions
  LabelElement,
  UnifiedFormField,
  UnifiedAnswerField,
  DatePicker,
  //
  Color,
  characterCount,
  HighlightExtension,
  TextStyle,
  TiptapUnderline,
  twitter,
  youtube
];

