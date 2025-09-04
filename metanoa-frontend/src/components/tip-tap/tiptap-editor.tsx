import * as React from "react"
import { EditorContent, useEditor, EditorContext } from "@tiptap/react"
import { useTranslation } from "react-i18next"

// --- Tiptap Core Extensions ---
import { StarterKit } from "@tiptap/starter-kit"
import { TextAlign } from "@tiptap/extension-text-align"
import { Highlight } from "@tiptap/extension-highlight"
import { Subscript } from "@tiptap/extension-subscript"
import { Superscript } from "@tiptap/extension-superscript"
import { Underline } from "@tiptap/extension-underline"
import { Strike } from "@tiptap/extension-strike"
import { Code } from "@tiptap/extension-code"
import { Link } from "@tiptap/extension-link"
// import { Selection } from "@tiptap/extensions"

// --- UI Primitives ---
import { Button } from "@/components/tip-tap/tiptap-ui-primitive/button"
import { Spacer } from "@/components/tip-tap/tiptap-ui-primitive/spacer"
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/tip-tap/tiptap-ui-primitive/toolbar"

// --- Tiptap Node ---
import "@/components/tip-tap/tiptap-node/blockquote-node/blockquote-node.scss"
import "@/components/tip-tap/tiptap-node/code-block-node/code-block-node.scss"
import "@/components/tip-tap/tiptap-node/list-node/list-node.scss"
import "@/components/tip-tap/tiptap-node/heading-node/heading-node.scss"
import "@/components/tip-tap/tiptap-node/paragraph-node/paragraph-node.scss"

// --- Tiptap UI ---
import { HeadingDropdownMenu } from "@/components/tip-tap/tiptap-ui/heading-dropdown-menu"
import { ListDropdownMenu } from "@/components/tip-tap/tiptap-ui/list-dropdown-menu"
import { BlockquoteButton } from "@/components/tip-tap/tiptap-ui/blockquote-button"
import { CodeBlockButton } from "@/components/tip-tap/tiptap-ui/code-block-button"
import {
  ColorHighlightPopover,
  ColorHighlightPopoverContent,
  ColorHighlightPopoverButton,
} from "@/components/tip-tap/tiptap-ui/color-highlight-popover"
import {
  LinkPopover,
  LinkContent,
  LinkButton,
} from "@/components/tip-tap/tiptap-ui/link-popover"
import { MarkButton } from "@/components/tip-tap/tiptap-ui/mark-button"
import { TextAlignButton } from "@/components/tip-tap/tiptap-ui/text-align-button"
import { UndoRedoButton } from "@/components/tip-tap/tiptap-ui/undo-redo-button"

// --- Icons ---
import { ArrowLeftIcon } from "@/components/tip-tap/tiptap-icons/arrow-left-icon"
import { HighlighterIcon } from "@/components/tip-tap/tiptap-icons/highlighter-icon"
import { LinkIcon } from "@/components/tip-tap/tiptap-icons/link-icon"

// --- Hooks ---
import { useIsMobile } from "@/hooks/use-mobile"
import { useWindowSize } from "@/hooks/tip-tap/use-window-size"
import { useCursorVisibility } from "@/hooks/tip-tap/use-cursor-visibility"

// --- Styles ---
// Removed global Tiptap styles import to prevent conflicts

// Custom styles for tip-tap editor
const tipTapEditorStyles = `
  /* Define toolbar color variables for the tip-tap editor scope - using shadcn color values */
  .tiptap-editor-wrapper {
    --tt-toolbar-bg-color: var(--white);
    --tt-toolbar-border-color: oklch(0.922 0 0); /* shadcn border color */
  }
  
  /* Handle dark mode for the tip-tap editor */
  .dark .tiptap-editor-wrapper {
    --tt-toolbar-bg-color: var(--black);
    --tt-toolbar-border-color: oklch(1 0 0 / 10%);
  }
  
  /* Scope all Tiptap styles to prevent global conflicts */
  .tiptap-editor-wrapper {
    /* Import fonts only for this component */
    font-family: "Inter", sans-serif;
    color: var(--tt-theme-text, inherit);
    font-optical-sizing: auto;
    font-weight: 400;
    font-style: normal;
  }
  
  .tiptap-editor-wrapper .simple-editor-content {
    max-width: none !important;
    width: 100% !important;
    margin: 0 !important;
  }
  
  .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor {
    padding: 1rem !important;
    min-height: 200px !important;
    border: 1px solid oklch(0.922 0 0) !important;
    border-top: none !important;
    border-radius: 0 0 0.375rem 0.375rem !important;
    background: oklch(1 0 0) !important;
    outline: none !important;
    transition: color 0.15s ease, box-shadow 0.15s ease !important;
    font-family: "DM Sans", sans-serif !important;
  }
  
  .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor:focus {
    outline: none !important;
  }
  
  .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor:focus-visible {
    outline: none !important;
  }
  
  /* Dark mode styles for the editor */
  .dark .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor {
    border: 1px solid oklch(1 0 0 / 10%) !important;
    border-top: none !important;
    background: oklch(0.145 0 0) !important;
  }
  
  .dark .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor:focus {
    outline: none !important;
  }
  
  .dark .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor:focus-visible {
    outline: none !important;
  }
  
  .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor p {
    margin: 0 !important;
  }
  
  .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor p:first-child {
    margin-top: 0 !important;
  }
  
  .tiptap-editor-wrapper .simple-editor-content .tiptap.ProseMirror.simple-editor p:last-child {
    margin-bottom: 0 !important;
  }
  
  /* Toolbar styling to match shadcn design */
  .tiptap-editor-wrapper .tiptap-toolbar {
    justify-content: flex-start !important;
    padding: 0.5rem !important;
    border: 1px solid var(--tt-toolbar-border-color) !important;
    border-bottom: none !important;
    border-radius: 0.375rem 0.375rem 0 0 !important;
    background: var(--tt-toolbar-bg-color) !important;
    margin-bottom: 0 !important;
  }
  
  .tiptap-editor-wrapper .tiptap-toolbar-group {
    justify-content: flex-start !important;
  }
  
  /* Make the toolbar sticky - overrides the default floating behavior */
  .tiptap-editor-wrapper .tiptap-toolbar[data-variant="floating"] {
    position: sticky !important;
    top: -1px !important;
    z-index: 10 !important;
    border-radius: 0.375rem 0.375rem 0 0 !important;
    border: 1px solid var(--tt-toolbar-border-color) !important;
    border-bottom: 1px solid var(--tt-toolbar-border-color) !important;
    box-shadow: none !important;
    padding: 0.5rem !important;
    background: var(--tt-toolbar-bg-color) !important;
    /* Ensure smooth scrolling behavior */
    scroll-behavior: smooth !important;
  }
  
  /* Add a subtle shadow when toolbar is sticky */
  .tiptap-editor-wrapper .tiptap-toolbar[data-variant="floating"]::after {
    content: '' !important;
    position: absolute !important;
    bottom: -1px !important;
    left: 0 !important;
    right: 0 !important;
    height: 1px !important;
    background: linear-gradient(to right, transparent, rgba(0, 0, 0, 0.1), transparent) !important;
    pointer-events: none !important;
  }
  
  /* Ensure proper stacking context in modal dialogs */
  .tiptap-editor-wrapper .tiptap-toolbar[data-variant="floating"] {
    isolation: isolate !important;
  }
  
  /* Handle dark mode for the shadow */
  .dark .tiptap-editor-wrapper .tiptap-toolbar[data-variant="floating"]::after {
    background: linear-gradient(to right, transparent, rgba(255, 255, 255, 0.1), transparent) !important;
  }
  
  /* Ensure toolbar groups are left-aligned */
  .tiptap-editor-wrapper .tiptap-toolbar > * {
    justify-content: flex-start !important;
  }
  
  .tiptap-editor-wrapper .tiptap-toolbar .tiptap-toolbar-group {
    justify-content: flex-start !important;
    margin-right: 0.5rem !important;
  }
  
  .tiptap-editor-wrapper .tiptap-toolbar .tiptap-separator {
    margin: 0 0.25rem !important;
  }
  
  /* Scope scrollbar styles to editor only */
  .tiptap-editor-wrapper ::-webkit-scrollbar {
    width: 0.25rem;
  }
  
  .tiptap-editor-wrapper * {
    scrollbar-width: thin;
    scrollbar-color: var(--tt-scrollbar-color, #cbd5e1) transparent;
  }
  
  .tiptap-editor-wrapper ::-webkit-scrollbar-thumb {
    background-color: var(--tt-scrollbar-color, #cbd5e1);
    border-radius: 9999px;
  }
  
  .tiptap-editor-wrapper ::-webkit-scrollbar-track {
    background: transparent;
  }
`

interface TipTapEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  readOnly?: boolean
}

const MainToolbarContent = ({
  onHighlighterClick,
  onLinkClick,
  isMobile,
}: {
  onHighlighterClick: () => void
  onLinkClick: () => void
  isMobile: boolean
}) => {
  return (
    <>
      <Spacer />

      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu levels={[1, 2, 3, 4]} portal={isMobile} />
        <ListDropdownMenu
          types={["bulletList", "orderedList"]}
          portal={isMobile}
        />
        <BlockquoteButton />
        <CodeBlockButton />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
        <MarkButton type="strike" />
        <MarkButton type="code" />
        <MarkButton type="underline" />
        {!isMobile ? (
          <ColorHighlightPopover />
        ) : (
          <ColorHighlightPopoverButton onClick={onHighlighterClick} />
        )}
        {!isMobile ? <LinkPopover /> : <LinkButton onClick={onLinkClick} />}
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="superscript" />
        <MarkButton type="subscript" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <TextAlignButton align="left" />
        <TextAlignButton align="center" />
        <TextAlignButton align="right" />
        <TextAlignButton align="justify" />
      </ToolbarGroup>

      <Spacer />

      {isMobile && <ToolbarSeparator />}
    </>
  )
}

const MobileToolbarContent = ({
  type,
  onBack,
}: {
  type: "highlighter" | "link"
  onBack: () => void
}) => (
  <>
    <ToolbarGroup>
      <Button onClick={onBack}>
        <ArrowLeftIcon />
        {type === "highlighter" ? (
          <HighlighterIcon />
        ) : (
          <LinkIcon />
        )}
      </Button>
    </ToolbarGroup>

    <ToolbarSeparator />

    {type === "highlighter" ? (
      <ColorHighlightPopoverContent />
    ) : (
      <LinkContent />
    )}
  </>
)

export function TipTapEditor({
  value,
  onChange,
  placeholder = "Add your report notes here...",
  className = "",
  readOnly = false
}: TipTapEditorProps) {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const windowSize = useWindowSize()
  const [mobileView, setMobileView] = React.useState<
    "main" | "highlighter" | "link"
  >("main")
  const toolbarRef = React.useRef<HTMLDivElement>(null)

  const editor = useEditor({
    content: value || '<p></p>', // Ensure we always have a valid content structure
    editable: !readOnly, // Make editor read-only when needed
    extensions: [
      StarterKit.configure({
        horizontalRule: false,
        // link: false, // We'll configure link separately
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Highlight.configure({ multicolor: true }),
      Superscript,
      Subscript,
      Underline,
      Strike,
      Code,
      Link.configure({
        openOnClick: false,
        // enableClickSelection: true,
      }),
      // Selection,
    ],
    editorProps: {
      attributes: {
        autocomplete: "off",
        autocorrect: "off",
        autocapitalize: "off",
        "aria-label": t("tiptap.placeholder.assessment_report"),
        class: "simple-editor",
        placeholder: placeholder || t("tiptap.placeholder.default"),
      },
    },
    onUpdate: ({ editor }) => {
      // Convert editor content to HTML string and call onChange
      const html = editor.getHTML()
      onChange(html)
    },
  })

  const bodyRect = useCursorVisibility({
    editor,
    overlayHeight: toolbarRef.current?.getBoundingClientRect().height ?? 0,
  })

  React.useEffect(() => {
    if (!isMobile && mobileView !== "main") {
      setMobileView("main")
    }
  }, [isMobile, mobileView])

  // Update editor content when value prop changes
  React.useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '<p></p>')
    }
  }, [editor, value])

  // Focus the editor when it's mounted
  React.useEffect(() => {
    if (editor) {
      editor.commands.focus()
    }
  }, [editor])

  return (
    <>
      <style>{tipTapEditorStyles}</style>
      <div className={`simple-editor-wrapper tiptap-editor-wrapper ${className}`}>
        <EditorContext.Provider value={{ editor }}>
          {/* Only show toolbar if not read-only */}
          {!readOnly && (
            <Toolbar
              ref={toolbarRef}
              data-variant="floating"
              style={
                isMobile
                  ? {
                      bottom: `calc(100% - ${windowSize.height - bodyRect.y}px)`,
                    }
                  : {}
              }
            >
              {mobileView === "main" ? (
                <MainToolbarContent
                  onHighlighterClick={() => setMobileView("highlighter")}
                  onLinkClick={() => setMobileView("link")}
                  isMobile={isMobile}
                />
              ) : (
                <MobileToolbarContent
                  type={mobileView === "highlighter" ? "highlighter" : "link"}
                  onBack={() => setMobileView("main")}
                />
              )}
            </Toolbar>
          )}

          <EditorContent
            editor={editor}
            role="presentation"
            className={`simple-editor-content ${readOnly ? 'bg-muted/30' : ''}`}
          />
        </EditorContext.Provider>
      </div>
    </>
  )
} 