import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { TextSelection } from "@tiptap/pm/state";
import { useRef, useEffect } from "react";
import { DragHandleMenu, useDragHandleMenu } from "@/editor/components/drag-handle-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/editor/lib/utils";

export const DatePickerComponent = ({ node, updateAttributes, editor, getPos }: NodeViewProps) => {
  const isEditable = editor.isEditable;
  
  // We no longer auto-save on every keystroke, so no loading state needed
  const isLabelLoading = false;

  // Use refs to avoid re-renders that cause phantom mouse events
  const labelInputRef = useRef<HTMLInputElement>(null);
  const { isMenuOpen, menuPosition, openMenu, closeMenu } = useDragHandleMenu();
  const componentRef = useRef<HTMLDivElement>(null);

  // Track if we just updated attributes to avoid overwriting during sync
  const justUpdatedRef = useRef<{ label: boolean }>({ label: false });
  
  // Track if this is the initial mount to ensure proper sync on load
  const isInitialMountRef = useRef(true);

  // Helper function to safely get editor node
  const getSafeEditorNode = () => {
    try {
      const pos = getPos();
      if (pos !== undefined && pos >= 0 && editor.state.doc.content.size > pos) {
        return editor.state.doc.nodeAt(pos);
      }
    } catch (error) {
      console.warn('🔍 [DatePicker] Error accessing editor node:', error);
    }
    return null;
  };

  // Helper function to format date for display
  const formatDisplayDate = (dateValue: string, dateFormat: string = "MMM d, yyyy"): string => {
    if (!dateValue) return "";
    try {
      const date = new Date(dateValue);
      return format(date, dateFormat);
    } catch (error) {
      console.warn('🔍 [DatePicker] Error formatting date:', error);
      return "";
    }
  };

  // Helper function to parse date value
  const parseDate = (dateValue: string): Date | undefined => {
    if (!dateValue) return undefined;
    try {
      return new Date(dateValue);
    } catch (error) {
      console.warn('🔍 [DatePicker] Error parsing date:', error);
      return undefined;
    }
  };

  // Add logging for node attributes changes
  console.log('🔄 [DatePicker] Component render:', {
    nodeId: node.attrs.id,
    label: node.attrs.label,
    value: node.attrs.value,
    placeholder: node.attrs.placeholder,
    isEditable,
    allAttrs: node.attrs,
    timestamp: new Date().toISOString()
  });

  // Early ID assignment if missing or empty
  if (!node.attrs.id || node.attrs.id === "") {
    const newId = crypto.randomUUID();
    updateAttributes({
      ...node.attrs,
      id: newId
    });
  }

  // Auto-focus the label input when the node is first inserted
  useEffect(() => {
    if (isEditable && isInitialMountRef.current && labelInputRef.current) {
      // Defer focus to ensure the input is mounted in the DOM
      setTimeout(() => {
        if (labelInputRef.current) {
          labelInputRef.current.focus();
          // Place caret at the very beginning of the input
          labelInputRef.current.setSelectionRange(0, 0);
        }
      }, 0);
    }
  }, [isEditable]);

  // Sync input values when node attributes change (from outside)
  // Only sync when inputs are not focused to avoid interfering with user typing
  useEffect(() => {
    // Get the current values directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentLabel = editorNode?.attrs?.label || node.attrs.label || "";

    console.log('🔄 [DatePicker] useEffect triggered:', {
      nodeLabel: node.attrs.label,
      editorNodeLabel: editorNode?.attrs?.label,
      currentLabel,
      isEditable,
      activeElement: document.activeElement?.tagName,
      labelInputFocused: document.activeElement === labelInputRef.current,
      justUpdatedLabel: justUpdatedRef.current.label,
      timestamp: new Date().toISOString()
    });

    // Only sync label if we didn't just update it ourselves (or on initial mount)
    if (labelInputRef.current && 
        labelInputRef.current.value !== currentLabel &&
        document.activeElement !== labelInputRef.current &&
        (!justUpdatedRef.current.label || isInitialMountRef.current)) {
      console.log('🔄 [DatePicker] Syncing label input:', {
        from: labelInputRef.current.value,
        to: currentLabel,
        reason: isInitialMountRef.current ? 'initial mount' : 'external update'
      });
      labelInputRef.current.value = currentLabel;
    }

    // Reset the just updated flags after a short delay
    if (justUpdatedRef.current.label) {
      const timeout = setTimeout(() => {
        justUpdatedRef.current = { label: false };
      }, 100);
      return () => clearTimeout(timeout);
    }

    // Mark initial mount as complete
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
    }
  }, [node.attrs.label, isEditable, editor, getPos]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      console.log('🎯 [DatePicker] Label Enter key pressed:', {
        currentValue: (e.target as HTMLInputElement).value,
        nodeLabel: node.attrs.label,
        timestamp: new Date().toISOString()
      });

      // Persist the current label value
      const currentValue = (e.target as HTMLInputElement).value;
      justUpdatedRef.current.label = true;
      updateAttributes({
        ...node.attrs,
        label: currentValue
      });

      // Move to next element
      const pos = getPos();
      if (pos !== undefined) {
        const endOfNodePos = pos + node.nodeSize;
        
        const { state, dispatch } = editor.view;
        const paragraphNode = state.schema.nodes.paragraph;
        if (paragraphNode) {
          const tr = state.tr.insert(endOfNodePos, paragraphNode.create());
          const newPos = endOfNodePos + 1;
          dispatch(tr.setSelection(TextSelection.create(tr.doc, newPos)));
          editor.view.focus();
        }
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      console.log('🎯 [DatePicker] Label Tab key pressed:', {
        currentValue: (e.target as HTMLInputElement).value,
        nodeLabel: node.attrs.label,
        timestamp: new Date().toISOString()
      });

      // Persist the current label value
      const currentValue = (e.target as HTMLInputElement).value;
      justUpdatedRef.current.label = true;
      updateAttributes({
        ...node.attrs,
        label: currentValue
      });

      // Move to next element
      const pos = getPos();
      if (pos !== undefined) {
        const endOfNodePos = pos + node.nodeSize;
        
        const { state, dispatch } = editor.view;
        const paragraphNode = state.schema.nodes.paragraph;
        if (paragraphNode) {
          const tr = state.tr.insert(endOfNodePos, paragraphNode.create());
          const newPos = endOfNodePos + 1;
          dispatch(tr.setSelection(TextSelection.create(tr.doc, newPos)));
          editor.view.focus();
        }
      }
    }
  };

  useEffect(() => {
    const handleDragHandleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const dragHandle = target.closest('.drag-handle');
      
      if (dragHandle && componentRef.current) {
        const componentRect = componentRef.current.getBoundingClientRect();
        const dragHandleRect = dragHandle.getBoundingClientRect();
        
        if (
          dragHandleRect.top >= componentRect.top - 10 &&
          dragHandleRect.bottom <= componentRect.bottom + 10
        ) {
          event.preventDefault();
          event.stopPropagation();
          
          openMenu({
            x: dragHandleRect.right + 8,
            y: dragHandleRect.top
          });
        }
      }
    };

    document.addEventListener('click', handleDragHandleClick);
    return () => document.removeEventListener('click', handleDragHandleClick);
  }, [openMenu]);

  // Handle date selection
  const handleDateSelect = (date: Date | undefined) => {
    const dateValue = date ? date.toISOString() : "";
    updateAttributes({ ...node.attrs, value: dateValue });
  };

  // Get disabled dates based on min/max date constraints
  const getDisabledDates = () => {
    const minDate = node.attrs.minDate ? parseDate(node.attrs.minDate) : undefined;
    const maxDate = node.attrs.maxDate ? parseDate(node.attrs.maxDate) : undefined;
    
    return (date: Date) => {
      if (minDate && date < minDate) return true;
      if (maxDate && date > maxDate) return true;
      return false;
    };
  };

  const QuestionLabel = () => {
    // Get the current label value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentLabel = editorNode?.attrs?.label || node.attrs.label || "";
    
    console.log('🏷️ [DatePicker] QuestionLabel render:', {
      nodeAttrsLabel: node.attrs.label,
      editorNodeLabel: editorNode?.attrs?.label,
      currentLabel,
      isLabelLoading,
      isEditable,
      timestamp: new Date().toISOString()
    });

    return (
      <div className="mb-2">
        <Label className={cn(
          "text-lg font-semibold tracking-tight",
          "text-foreground", // Remove opacity - make it fully black
          "dark:text-foreground" // Remove opacity for dark mode too
        )}>
          {isEditable ? (
            isLabelLoading ? (
              <div className={cn(
                "animate-pulse bg-muted h-8 rounded w-full",
                "px-0 text-lg font-semibold",
                "bg-transparent border-0 shadow-none",
                "text-foreground/50 flex items-center"
              )}>
                <span className="text-sm">Saving label...</span>
              </div>
            ) : (
              <Input
                ref={labelInputRef}
                defaultValue={currentLabel}
                onFocus={(e) => {
                  console.log('🎯 [DatePicker] Label onFocus:', {
                    currentValue: e.target.value,
                    nodeLabel: node.attrs.label,
                    timestamp: new Date().toISOString()
                  });
                }}
                onBlur={(e) => {
                  const value = e.target.value;
                  if (node.attrs.label !== value) {
                    justUpdatedRef.current.label = true;
                    updateAttributes({
                      ...node.attrs,
                      label: value
                    });
                  }
                }}
                // No per-keystroke persistence; value saved on Tab/Enter navigation or blur
                placeholder="Type a question"
                onKeyDown={handleKeyDown}
                className={cn(
                  "px-0 text-lg font-semibold",
                  "bg-transparent border-0 shadow-none",
                  "focus-visible:ring-0",
                  "text-foreground", // Ensure text is fully black
                  "placeholder:text-foreground/70", // Make placeholder darker and more visible
                  "dark:text-foreground",
                  "dark:placeholder:text-foreground/70" // Make dark mode placeholder darker too
                )}
              />
            )
          ) : (
            <span>
              {node.attrs.label || "Untitled Question"}
              {node.attrs.required && (
                <span className="text-destructive ml-1 animate-pulse">*</span>
              )}
            </span>
          )}
        </Label>
      </div>
    );
  };

  const DatePickerInput = () => {
    const selectedDate = parseDate(node.attrs.value);
    const displayValue = node.attrs.value ? formatDisplayDate(node.attrs.value, node.attrs.dateFormat) : "";

    return (
      <div className="space-y-3">
        {isEditable ? (
          <div className="space-y-2">
            {/* Editor mode - show disabled input like multi-select */}
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                value={displayValue}
                placeholder={node.attrs.placeholder}
                disabled
                className={cn(
                  "pl-10 border-dashed cursor-not-allowed",
                  "bg-muted/30 text-muted-foreground"
                )}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Form view mode - interactive date picker */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? (
                    formatDisplayDate(node.attrs.value, node.attrs.dateFormat)
                  ) : (
                    <span>{node.attrs.placeholder}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  disabled={getDisabledDates()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <NodeViewWrapper 
        ref={componentRef}
        className={cn(
          // Remove the opacity effect completely
          // node.attrs.hidden && "opacity-50",
          "group"
        )}
        data-drag-handle
      >
        <div 
          className="mb-4"
        >
          <QuestionLabel />
          <DatePickerInput />
        </div>
      </NodeViewWrapper>

      <DragHandleMenu
        editor={editor}
        node={node}
        updateAttributes={updateAttributes}
        getPos={getPos}
        isOpen={isMenuOpen}
        onClose={closeMenu}
        position={menuPosition}
      >
        {/* <DatePickerMenu
          node={node}
          updateAttributes={updateAttributes}
        /> */}
      </DragHandleMenu>
    </>
  );
};
