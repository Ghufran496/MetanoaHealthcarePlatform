import { useEffect } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Markdown } from "tiptap-markdown";
import { cn } from "@/lib/utils";

/**
 * Props for MarkdownEditor component.
 */
interface MarkdownEditorProps {
  /** Markdown content string */
  value: string;
  /** Callback invoked whenever the markdown changes */
  onChange: (markdown: string) => void;
  /** Optional className for the outer wrapper */
  className?: string;
  /** Whether the editor should be editable (defaults to true) */
  editable?: boolean;
}

/**
 * MarkdownEditor provides a minimal Tiptap editor configured with the
 * `tiptap-markdown` extension so it can ingest and output **Markdown**.
 * The component is unstyled except for a thin border; styling can be
 * overridden via the `className` prop.
 */
const MarkdownEditor: React.FC<MarkdownEditorProps> = ({
  value,
  onChange,
  className,
  editable = true,
}) => {
  // Initialise the editor
  const editor = useEditor(
    {
      editable,
      extensions: [StarterKit, Markdown],
      content: value,
      onUpdate({ editor }) {
        // Obtain the markdown string from the Markdown storage
        const md = (editor.storage.markdown as any).getMarkdown();
        onChange(md);
      },
    },
    [] // create editor only once to preserve focus
  );

  // Sync external value changes (e.g., reset) into the editor
  useEffect(() => {
    if (editor && value !== editor.storage.markdown.getMarkdown()) {
      editor.commands.setContent(value);
    }
  }, [editor, value]);

  if (!editor) return null;

  return (
    <div
      className={cn(
        "min-h-[200px] border rounded-md focus:outline-none focus-visible:outline-none focus:border-gray-300",
        className
      )}
    >
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none p-4 focus:outline-none focus-visible:outline-none"
      />
    </div>
  );
};

export default MarkdownEditor; 