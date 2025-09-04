import * as React from "react"
import { useIsMobile } from "@/hooks/use-mobile"
import { useWindowSize } from "@/hooks/tip-tap/use-window-size"
import { useTranslation } from "react-i18next"
import {
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
} from "@/components/tip-tap/tiptap-ui-primitive/toolbar"
import { Spacer } from "@/components/tip-tap/tiptap-ui-primitive/spacer"
import { Button } from "@/components/tip-tap/tiptap-ui-primitive/button"
import { 
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from "@/components/tip-tap/tiptap-ui-primitive/dropdown-menu"
import { Separator } from "@/components/tip-tap/tiptap-ui-primitive/separator"
import { ChevronDownIcon } from "@/components/tip-tap/tiptap-icons/chevron-down-icon"

// Import all toolbar components
import { UndoRedoButton } from "@/components/tip-tap/tiptap-ui/undo-redo-button"
import { HeadingDropdownMenu } from "@/components/tip-tap/tiptap-ui/heading-dropdown-menu"
import { ListDropdownMenu } from "@/components/tip-tap/tiptap-ui/list-dropdown-menu"
import { BlockquoteButton } from "@/components/tip-tap/tiptap-ui/blockquote-button"
import { CodeBlockButton } from "@/components/tip-tap/tiptap-ui/code-block-button"
import { MarkButton } from "@/components/tip-tap/tiptap-ui/mark-button"
import { TextAlignButton } from "@/components/tip-tap/tiptap-ui/text-align-button"
import { ColorHighlightPopover } from "@/components/tip-tap/tiptap-ui/color-highlight-popover"
import { LinkPopover } from "@/components/tip-tap/tiptap-ui/link-popover"

interface ResponsiveToolbarProps {
  onHighlighterClick?: () => void
  onLinkClick?: () => void
}

export function ResponsiveToolbar({ 
  onHighlighterClick, 
  onLinkClick 
}: ResponsiveToolbarProps) {
  const isMobile = useIsMobile()
  const { width } = useWindowSize()
  const { t } = useTranslation()
  
  // Determine which groups to show based on screen size
  const showMediumPriority = width >= 768 // tablet+
  const showLowPriority = width >= 1024 // desktop+
  
  // Components for the "More" dropdown (low priority items)
  const MoreMenuItems = () => (
    <>
      <DropdownMenuItem>
        <MarkButton type="superscript" />
        <span>{t("tiptap.toolbar.superscript")}</span>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <MarkButton type="subscript" />
        <span>{t("tiptap.toolbar.subscript")}</span>
      </DropdownMenuItem>
      <Separator />
      <DropdownMenuItem>
        <ColorHighlightPopover />
        <span>{t("tiptap.toolbar.highlight")}</span>
      </DropdownMenuItem>
      <DropdownMenuItem>
        <LinkPopover />
        <span>{t("tiptap.toolbar.link")}</span>
      </DropdownMenuItem>
    </>
  )

  return (
    <Toolbar data-variant="floating">
      <Spacer />

      {/* High Priority - Always visible */}
      <ToolbarGroup>
        <UndoRedoButton action="undo" />
        <UndoRedoButton action="redo" />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <HeadingDropdownMenu levels={[1, 2, 3, 4]} portal={isMobile} />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <MarkButton type="bold" />
        <MarkButton type="italic" />
        <MarkButton type="strike" />
        <MarkButton type="code" />
        <MarkButton type="underline" />
      </ToolbarGroup>

      {/* Medium Priority - Visible on tablet+ */}
      {showMediumPriority && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            <ListDropdownMenu
              types={["bulletList", "orderedList"]}
              portal={isMobile}
            />
            <BlockquoteButton />
            <CodeBlockButton />
          </ToolbarGroup>

          <ToolbarSeparator />
          <ToolbarGroup>
            <TextAlignButton align="left" />
            <TextAlignButton align="center" />
            <TextAlignButton align="right" />
            <TextAlignButton align="justify" />
          </ToolbarGroup>
        </>
      )}

      {/* Low Priority - Collapsed into "More" menu on smaller screens */}
      {!showLowPriority && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button data-style="ghost">
                  {t("tiptap.toolbar.more")}
                  <ChevronDownIcon className="ml-1 h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <MoreMenuItems />
              </DropdownMenuContent>
            </DropdownMenu>
          </ToolbarGroup>
        </>
      )}

      {/* Low Priority - Visible on desktop */}
      {showLowPriority && (
        <>
          <ToolbarSeparator />
          <ToolbarGroup>
            <MarkButton type="superscript" />
            <MarkButton type="subscript" />
          </ToolbarGroup>

          <ToolbarSeparator />
          <ToolbarGroup>
            <ColorHighlightPopover />
            <LinkPopover />
          </ToolbarGroup>
        </>
      )}

      <Spacer />
    </Toolbar>
  )
} 