"use client";
import React, { useState } from "react";
import {
  EditorRoot,
  EditorCommand,
  EditorCommandItem,
  EditorCommandEmpty,
  EditorContent,
  EditorCommandList,
  EditorBubble,
} from "novel";
import { ImageResizer, handleCommandNavigation } from "novel";
import { handleImageDrop, handleImagePaste } from "novel";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/editor/lib/utils";
import { defaultExtensions } from "../../extensions/extensions";
import { slashCommand, suggestionItems } from "../slash-comand";
import { uploadFn } from "../image-comand";
import { NodeSelector } from "../selectors/node-selector";
import { LinkSelector } from "../selectors/link-selector";
import { TextButtons } from "../selectors/text-buttons";
import { ColorSelector } from "../selectors/color-selector";

const extensions = [...defaultExtensions, slashCommand];

interface EditorProp {
  initialValue?: any;
  isEditable?: boolean;
  onChange: (jsonValue: any, htmlValue?: any) => void;
}

const Editor = React.forwardRef<any, EditorProp>(({ initialValue, onChange, isEditable = true }, ref) => {
  const [openNode, setOpenNode] = useState(false);
  const [openColor, setOpenColor] = useState(false);
  const [openLink, setOpenLink] = useState(false);
  const editorInstanceRef = React.useRef<any>(null);

  // Expose the editor instance through the ref
  React.useImperativeHandle(ref, () => editorInstanceRef.current);

  return (
    <EditorRoot>
      <EditorContent
        className={cn({
          "p-4 rounded-xl min-h-[200px]": isEditable,
          "w-full ": !isEditable,
        })}
        {...(initialValue ? { initialContent: initialValue } : {})}
        extensions={extensions}
        editorProps={{
          handleDOMEvents: {
            keydown: (_view, event) => handleCommandNavigation(event),
          },
          handlePaste: (view, event) => handleImagePaste(view, event, uploadFn),
          handleDrop: (view, event, _slice, moved) =>
            handleImageDrop(view, event, moved, uploadFn),
          attributes: {
            class:
              "prose prose-lg dark:prose-invert prose-headings:font-title font-default focus:outline-none max-w-full",
          },
        }}
        editable={isEditable}
        onUpdate={({ editor }) => {
          editorInstanceRef.current = editor;

          onChange(editor.getJSON(), editor.getHTML());
        }}
        onCreate={({ editor }) => {
          editorInstanceRef.current = editor;

        }}
        slotAfter={<ImageResizer />}
      >
        <EditorCommand className="z-50 h-auto max-h-[330px] overflow-y-auto rounded-md border border-muted bg-background px-1 py-2 shadow-md transition-all">
          <EditorCommandEmpty className="px-2 text-muted-foreground">
            No results
          </EditorCommandEmpty>
          <EditorCommandList>
            {suggestionItems.map((item: any) => (
              <EditorCommandItem
                value={item.title}
                onCommand={(val) => item.command?.(val)}
                className={`flex w-full items-center space-x-2 rounded-md px-2 py-1 text-left text-sm hover:bg-accent aria-selected:bg-accent `}
                key={item.title}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md border border-muted bg-background">
                  {React.isValidElement(item.icon) ? item.icon : null}
                </div>
                <div>
                  <p className="font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </EditorCommandItem>
            ))}
          </EditorCommandList>
        </EditorCommand>

        <EditorBubble
          tippyOptions={{
            placement: "top",
          }}
          className="flex w-fit max-w-[90vw] overflow-hidden rounded-md border border-muted bg-background shadow-xl"
        >
          <Separator orientation="vertical" />
          <NodeSelector open={openNode} onOpenChange={setOpenNode} />
          <Separator orientation="vertical" />
          <LinkSelector open={openLink} onOpenChange={setOpenLink} />
          <Separator orientation="vertical" />
          <TextButtons />
          <Separator orientation="vertical" />
          <ColorSelector open={openColor} onOpenChange={setOpenColor} />
        </EditorBubble>
      </EditorContent>
    </EditorRoot>
  );
});

Editor.displayName = "Editor";

export default Editor;
