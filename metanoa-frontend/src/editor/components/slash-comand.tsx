import {
    CheckSquare,
    Code,
    Heading1,
    Heading2,
    Heading3,
    ImageIcon,
    List,
    ListOrdered,
    MessageSquarePlus,
    Text,
    TextQuote,
    Twitter,
    Type,
    Youtube,
    FileText,
    Square,
    ChevronDown,
    Layers,
    Tag,
    CalendarIcon,
} from "lucide-react";
import { createSuggestionItems } from "novel";
import { Command, renderItems } from "novel";
import { uploadFn } from "./image-comand";

export const suggestionItems = createSuggestionItems([
    {
        title: "Send Feedback",
        description: "Let us know how we can improve.",
        icon: <MessageSquarePlus size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).run();
            window.open("/feedback", "_blank");
        },
    },
    {
        title: "Text",
        description: "Just start typing with plain text.",
        searchTerms: ["p", "paragraph"],
        icon: <Text size={18} />,
        command: ({ editor, range }) => {
            editor
                .chain()
                .focus()
                .deleteRange(range)
                .toggleNode("paragraph", "paragraph")
                .run();
        },
    },
    {
        title: "Short Answer",
        description: "Add a short answer question",
        searchTerms: ["input", "text", "short", "answer", "question", "form"],
        icon: <Type size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertUnifiedAnswerField('shortAnswer').run();
        },
    },
    {
        title: "Long Answer",
        description: "Add a long answer question with textarea",
        searchTerms: ["textarea", "long", "answer", "paragraph", "essay", "form"],
        icon: <FileText size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertUnifiedAnswerField('longAnswer').run();
        },
    },
    {
        title: "Multiple Choice",
        description: "Add a multiple choice question with radio buttons",
        searchTerms: ["radio", "multiple", "choice", "select", "option", "form"],
        icon: <Square size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertUnifiedFormField('multiple-choice').run();
        },
    },
    {
        title: "Checkboxes",
        description: "Add checkboxes for multiple selections",
        searchTerms: ["checkbox", "check", "multiple", "select", "option", "form"],
        icon: <CheckSquare size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertUnifiedFormField('checkboxes').run();
        },
    },
    {
        title: "Dropdown",
        description: "Add a dropdown selection field",
        searchTerms: ["dropdown", "select", "option", "list", "form"],
        icon: <ChevronDown size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertUnifiedFormField('dropdown').run();
        },
    },
    {
        title: "Multi-Select",
        description: "Add a multi-select dropdown field",
        searchTerms: ["multi", "select", "multiple", "dropdown", "option", "form"],
        icon: <Layers size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertUnifiedFormField('multi-select').run();
        },
    },
    {
        title: "Date Picker",
        description: "Add a date selection field",
        searchTerms: ["date", "calendar", "picker", "form", "select", "time"],
        icon: <CalendarIcon size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertDatePicker().run();
        },
    },
    {
        title: "Label",
        description: "Add a text label or heading",
        searchTerms: ["label", "text", "heading", "title", "description"],
        icon: <Tag size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).insertLabel().run();
        },
    },
    // {
    //     title: "To-do List",
    //     description: "Track tasks with a to-do list.",
    //     searchTerms: ["todo", "task", "list", "check", "checkbox"],
    //     icon: <CheckSquare size={18} />,
    //     command: ({ editor, range }) => {
    //         editor.chain().focus().deleteRange(range).toggleTaskList().run();
    //     },
    // },
    {
        title: "Heading 1",
        description: "Big section heading.",
        searchTerms: ["title", "big", "large"],
        icon: <Heading1 size={18} />,
        command: ({ editor, range }) => {
            editor
                .chain()
                .focus()
                .deleteRange(range)
                .setNode("heading", { level: 1 })
                .run();
        },
    },
    {
        title: "Heading 2",
        description: "Medium section heading.",
        searchTerms: ["subtitle", "medium"],
        icon: <Heading2 size={18} />,
        command: ({ editor, range }) => {
            editor
                .chain()
                .focus()
                .deleteRange(range)
                .setNode("heading", { level: 2 })
                .run();
        },
    },
    {
        title: "Heading 3",
        description: "Small section heading.",
        searchTerms: ["subtitle", "small"],
        icon: <Heading3 size={18} />,
        command: ({ editor, range }) => {
            editor
                .chain()
                .focus()
                .deleteRange(range)
                .setNode("heading", { level: 3 })
                .run();
        },
    },
    {
        title: "Bullet List",
        description: "Create a simple bullet list.",
        searchTerms: ["unordered", "point"],
        icon: <List size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).toggleBulletList().run();
        },
    },
    {
        title: "Numbered List",
        description: "Create a list with numbering.",
        searchTerms: ["ordered"],
        icon: <ListOrdered size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).toggleOrderedList().run();
        },
    },
    {
        title: "Quote",
        description: "Capture a quote.",
        searchTerms: ["blockquote"],
        icon: <TextQuote size={18} />,
        command: ({ editor, range }) =>
            editor
                .chain()
                .focus()
                .deleteRange(range)
                .toggleNode("paragraph", "paragraph")
                .toggleBlockquote()
                .run(),
    },
    {
        title: "Code",
        description: "Capture a code snippet.",
        searchTerms: ["codeblock"],
        icon: <Code size={18} />,
        command: ({ editor, range }) =>
            editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
    },
    {
        title: "Image",
        description: "Upload an image from your computer.",
        searchTerms: ["photo", "picture", "media"],
        icon: <ImageIcon size={18} />,
        command: ({ editor, range }) => {
            editor.chain().focus().deleteRange(range).run();
            // upload image
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.onchange = async () => {
                if (input.files?.length) {
                    const file = input.files[0];
                    const pos = editor.view.state.selection.from;
                    uploadFn(file, editor.view, pos);
                }
            };
            input.click();
        },
    },
    {
        title: "Youtube",
        description: "Embed a Youtube video.",
        searchTerms: ["video", "youtube", "embed"],
        icon: <Youtube size={18} />,
        command: ({ editor, range }) => {
            const videoLink = prompt("Please enter Youtube Video Link");
            //From https://regexr.com/3dj5t
            const ytregex = new RegExp(
                /^((?:https?:)?\/\/)?((?:www|m)\.)?((?:youtube\.com|youtu.be))(\/(?:[\w\-]+\?v=|embed\/|v\/)?)([\w\-]+)(\S+)?$/,
            );
            if (!videoLink) return;
            if (ytregex.test(videoLink)) {
                editor
                    .chain()
                    .focus()
                    .deleteRange(range)
                    .setYoutubeVideo({
                        src: videoLink,
                    })
                    .run();
            } else {
                if (videoLink !== null) {
                    alert("Please enter a correct Youtube Video Link");
                }
            }
        },
    },
    {
        title: "Twitter",
        description: "Embed a Tweet.",
        searchTerms: ["twitter", "embed"],
        icon: <Twitter size={18} />,
        command: ({ editor, range }) => {
            const tweetLink = prompt("Please enter Twitter Link");
            const tweetRegex = new RegExp(/^https?:\/\/(www\.)?x\.com\/([a-zA-Z0-9_]{1,15})(\/status\/(\d+))?(\/\S*)?$/);
            if (!tweetLink) return;
            if (tweetRegex.test(tweetLink)) {
                editor
                    .chain()
                    .focus()
                    .deleteRange(range)
                    .setTweet({
                        src: tweetLink,
                    })
                    .run();
            } else {
                if (tweetLink !== null) {
                    alert("Please enter a correct Twitter Link");
                }
            }
        },
    },
]);

export const slashCommand = Command.configure({
    suggestion: {
        items: () => suggestionItems,
        render: renderItems,
    },
});
