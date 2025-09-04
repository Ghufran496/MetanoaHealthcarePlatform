import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { UnifiedAnswerFieldComponent } from "./UnifiedAnswerFieldComponent";
import { generateUUID } from "@/editor/helpers/uuid";

export interface UnifiedAnswerFieldOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    unifiedAnswerField: {
      /**
       * Insert a unified answer field (short or long)
       */
      insertUnifiedAnswerField: (type: 'shortAnswer' | 'longAnswer') => ReturnType;
    };
  }
}

export const UnifiedAnswerField = Node.create<UnifiedAnswerFieldOptions>({
  name: "unifiedAnswerField",

  group: "block",

  content: "",

  draggable: true,

  isolating: true,

  atom: true,

  selectable: false,

  addOptions() {
    return {
      HTMLAttributes: {
        class: [
          "not-prose",
          "relative",
          "w-full",
          "rounded-xl",
          "bg-background",
          "p-6",
          "mb-12",
          "border",
          "border-border",
          "hover:border-primary/50",
          "focus-within:border-primary",
          "transition-colors",
          "shadow-sm",
          "hover:shadow-md",
          "transition-shadow",
          "dark:bg-background/95",
          "dark:border-border/50",
          "dark:hover:border-primary/50",
          "dark:focus-within:border-primary",
          "motion-safe:animate-fade-in",
          "motion-safe:animate-duration-300",
        ].join(" "),
      },
    };
  },

  addAttributes() {
    return {
      id: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-id"),
        renderHTML: (attributes) => {
          if (!attributes.id) return {};
          return { "data-id": attributes.id };
        },
      },
      type: {
        default: "shortAnswer",
        parseHTML: (element) => element.getAttribute("data-type") || "shortAnswer",
        renderHTML: (attributes) => {
          if (!attributes.type) return {};
          return { "data-type": attributes.type };
        },
      },
      label: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-label"),
        renderHTML: (attributes) => {
          if (!attributes.label) return {};
          return { "data-label": attributes.label };
        },
      },
      placeholder: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-placeholder"),
        renderHTML: (attributes) => {
          if (!attributes.placeholder) return {};
          return { "data-placeholder": attributes.placeholder };
        },
      },
      value: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-value"),
        renderHTML: (attributes) => {
          if (!attributes.value) return {};
          return { "data-value": attributes.value };
        },
      },
      required: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-required") === "true",
        renderHTML: (attributes) => {
          if (!attributes.required) return {};
          return { "data-required": attributes.required.toString() };
        },
      },
      hasDefaultAnswer: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-has-default-answer") === "true",
        renderHTML: (attributes) => {
          if (!attributes.hasDefaultAnswer) return {};
          return { "data-has-default-answer": attributes.hasDefaultAnswer.toString() };
        },
      },
      defaultAnswer: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-default-answer"),
        renderHTML: (attributes) => {
          if (!attributes.defaultAnswer) return {};
          return { "data-default-answer": attributes.defaultAnswer };
        },
      },
      hasMinCharacters: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-has-min-characters") === "true",
        renderHTML: (attributes) => {
          if (!attributes.hasMinCharacters) return {};
          return { "data-has-min-characters": attributes.hasMinCharacters.toString() };
        },
      },
      minCharacters: {
        default: 0,
        parseHTML: (element) => parseInt(element.getAttribute("data-min-characters") || "0"),
        renderHTML: (attributes) => {
          if (!attributes.minCharacters) return {};
          return { "data-min-characters": attributes.minCharacters.toString() };
        },
      },
      hasMaxCharacters: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-has-max-characters") === "true",
        renderHTML: (attributes) => {
          if (!attributes.hasMaxCharacters) return {};
          return { "data-has-max-characters": attributes.hasMaxCharacters.toString() };
        },
      },
      maxCharacters: {
        default: 0,
        parseHTML: (element) => parseInt(element.getAttribute("data-max-characters") || "0"),
        renderHTML: (attributes) => {
          if (!attributes.maxCharacters) return {};
          return { "data-max-characters": attributes.maxCharacters.toString() };
        },
      },
      hidden: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-hidden") === "true",
        renderHTML: (attributes) => {
          if (!attributes.hidden) return {};
          return { "data-hidden": attributes.hidden.toString() };
        },
      },
    };
  },

  parseHTML() {
    return [{ tag: "div[data-type='unified-answer-field']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "unified-answer-field" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(UnifiedAnswerFieldComponent);
  },

  addCommands() {
    return {
      insertUnifiedAnswerField: (type: 'shortAnswer' | 'longAnswer' = 'shortAnswer') => ({ commands }) => {
        return commands.insertContent({
          type: this.name,
          attrs: {
            id: generateUUID(),
            type: type,
            label: "",
            placeholder: "",
            value: "",
          },
        });
      },
    };
  },
}); 