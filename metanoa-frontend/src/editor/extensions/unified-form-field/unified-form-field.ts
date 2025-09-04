import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { UnifiedFormFieldComponent } from "./UnifiedFormFieldComponent";
import { generateUUID } from "@/editor/helpers/uuid";

export type FormFieldType = "checkboxes" | "dropdown" | "multi-select" | "multiple-choice";

export interface UnifiedFormFieldOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    unifiedFormField: {
      /**
       * Insert a unified form field
       */
      insertUnifiedFormField: (type: FormFieldType) => ReturnType;
      /**
       * Insert a checkboxes field
       */
      insertCheckboxes: () => ReturnType;
      /**
       * Insert a dropdown field
       */
      insertDropdown: () => ReturnType;
      /**
       * Insert a multi-select field
       */
      insertMultiSelect: () => ReturnType;
      /**
       * Insert a multiple choice field
       */
      insertMultipleChoice: () => ReturnType;
    };
  }
}

export const UnifiedFormField = Node.create<UnifiedFormFieldOptions>({
  name: "unifiedFormField",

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
        default: "multiple-choice" as FormFieldType,
        parseHTML: (element) => element.getAttribute("data-type") as FormFieldType,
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
      options: {
        default: [],
        parseHTML: (element) => {
          const options = element.getAttribute("data-options");
          return options ? JSON.parse(options) : [];
        },
        renderHTML: (attributes) => {
          if (!attributes.options) return {};
          return { "data-options": JSON.stringify(attributes.options) };
        },
      },
      selectedValue: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-selected-value"),
        renderHTML: (attributes) => {
          if (!attributes.selectedValue) return {};
          return { "data-selected-value": attributes.selectedValue };
        },
      },
      selectedValues: {
        default: [],
        parseHTML: (element) => {
          const values = element.getAttribute("data-selected-values");
          return values ? JSON.parse(values) : [];
        },
        renderHTML: (attributes) => {
          if (!attributes.selectedValues) return {};
          return { "data-selected-values": JSON.stringify(attributes.selectedValues) };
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
      required: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-required") === "true",
        renderHTML: (attributes) => {
          if (!attributes.required) return {};
          return { "data-required": attributes.required.toString() };
        },
      },
      allowOther: {
        default: false,
        parseHTML: (element) => element.getAttribute("data-allow-other") === "true",
        renderHTML: (attributes) => {
          if (!attributes.allowOther) return {};
          return { "data-allow-other": attributes.allowOther.toString() };
        },
      },
      otherValue: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-other-value"),
        renderHTML: (attributes) => {
          if (!attributes.otherValue) return {};
          return { "data-other-value": attributes.otherValue };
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
    return [{ tag: "div[data-type='unified-form-field']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "unified-form-field" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(UnifiedFormFieldComponent);
  },

  addCommands() {
    return {
      insertUnifiedFormField: (type: FormFieldType) => ({ commands }) => {
        const defaultAttrs = {
          id: generateUUID(),
          type,
          label: "",
          options: [""],
          required: false,
          hidden: false,
        };

        // Add type-specific default attributes
        switch (type) {
          case "checkboxes":
          case "multi-select":
            return commands.insertContent({
              type: this.name,
              attrs: {
                ...defaultAttrs,
                selectedValues: [],
                allowOther: false,
                otherValue: "",
              },
            });
          case "dropdown":
            return commands.insertContent({
              type: this.name,
              attrs: {
                ...defaultAttrs,
                selectedValue: "",
                placeholder: "Select an option",
              },
            });
          case "multiple-choice":
            return commands.insertContent({
              type: this.name,
              attrs: {
                ...defaultAttrs,
                selectedValue: "",
                allowOther: false,
                otherValue: "",
              },
            });
          default:
            return commands.insertContent({
              type: this.name,
              attrs: defaultAttrs,
            });
        }
      },
      insertCheckboxes: () => ({ commands }) => {
        return commands.insertUnifiedFormField("checkboxes");
      },
      insertDropdown: () => ({ commands }) => {
        return commands.insertUnifiedFormField("dropdown");
      },
      insertMultiSelect: () => ({ commands }) => {
        return commands.insertUnifiedFormField("multi-select");
      },
      insertMultipleChoice: () => ({ commands }) => {
        return commands.insertUnifiedFormField("multiple-choice");
      },
    };
  },
}); 