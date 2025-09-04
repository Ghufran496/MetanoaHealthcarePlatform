import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { LabelComponent } from "./LabelComponent";
import { generateUUID } from "@/editor/helpers/uuid";

export interface LabelOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    labelElement: {
      /**
       * Insert a label element
       */
      insertLabel: () => ReturnType;
    };
  }
}

export const LabelElement = Node.create<LabelOptions>({
  name: "labelElement",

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
      text: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-text"),
        renderHTML: (attributes) => {
          if (!attributes.text) return {};
          return { "data-text": attributes.text };
        },
      },
      size: {
        default: "medium",
        parseHTML: (element) => element.getAttribute("data-size"),
        renderHTML: (attributes) => {
          if (!attributes.size) return {};
          return { "data-size": attributes.size };
        },
      },
      color: {
        default: "default",
        parseHTML: (element) => element.getAttribute("data-color"),
        renderHTML: (attributes) => {
          if (!attributes.color) return {};
          return { "data-color": attributes.color };
        },
      },
      alignment: {
        default: "left",
        parseHTML: (element) => element.getAttribute("data-alignment"),
        renderHTML: (attributes) => {
          if (!attributes.alignment) return {};
          return { "data-alignment": attributes.alignment };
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
    return [{ tag: "div[data-type='label']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "label" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(LabelComponent);
  },

  addCommands() {
    return {
      insertLabel: () => ({ commands }) => {
        return commands.insertContent({
          type: this.name,
          attrs: {
            id: generateUUID(),
            text: "",
            size: "medium",
            color: "default",
            alignment: "left",
          },
        });
      },
    };
  },
}); 
