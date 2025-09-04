import { Node, mergeAttributes } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { DatePickerComponent } from "./DatePickerComponent";
import { generateUUID } from "@/editor/helpers/uuid";

export interface DatePickerOptions {
  HTMLAttributes: Record<string, any>;
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    datePicker: {
      /**
       * Insert a date picker field
       */
      insertDatePicker: () => ReturnType;
    };
  }
}

export const DatePicker = Node.create<DatePickerOptions>({
  name: "datePicker",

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
      label: {
        default: "",
        parseHTML: (element) => element.getAttribute("data-label"),
        renderHTML: (attributes) => {
          if (!attributes.label) return {};
          return { "data-label": attributes.label };
        },
      },
      placeholder: {
        default: "Select a date",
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
      dateFormat: {
        default: "MMM d, yyyy",
        parseHTML: (element) => element.getAttribute("data-date-format"),
        renderHTML: (attributes) => {
          if (!attributes.dateFormat) return {};
          return { "data-date-format": attributes.dateFormat };
        },
      },
      minDate: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-min-date"),
        renderHTML: (attributes) => {
          if (!attributes.minDate) return {};
          return { "data-min-date": attributes.minDate };
        },
      },
      maxDate: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-max-date"),
        renderHTML: (attributes) => {
          if (!attributes.maxDate) return {};
          return { "data-max-date": attributes.maxDate };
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
    return [{ tag: "div[data-type='date-picker']" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "date-picker" })];
  },

  addNodeView() {
    return ReactNodeViewRenderer(DatePickerComponent);
  },

  addCommands() {
    return {
      insertDatePicker: () => ({ commands }) => {
        return commands.insertContent({
          type: this.name,
          attrs: {
            id: generateUUID(),
            label: "",
            placeholder: "Select a date",
            value: "",
            required: false,
            dateFormat: "MMM d, yyyy",
            minDate: null,
            maxDate: null,
            hidden: false,
          },
        });
      },
    };
  },
});
