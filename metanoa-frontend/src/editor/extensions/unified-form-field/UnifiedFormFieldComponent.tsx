import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { TextSelection } from "@tiptap/pm/state";
import { useRef, useEffect } from "react";
import { DragHandleMenu, useDragHandleMenu } from "@/editor/components/drag-handle-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { MultiSelection } from "@/components/ui/multi-selection";
import { cn } from "@/editor/lib/utils";
import type { FormFieldType } from "./unified-form-field";
// import { UnifiedFormFieldMenu } from "./UnifiedFormFieldMenu";

export const UnifiedFormFieldComponent = ({ node, updateAttributes, editor, getPos }: NodeViewProps) => {
  const isEditable = editor.isEditable;
  const fieldType = node.attrs.type as FormFieldType;
  
  // We no longer auto-save on every keystroke, so no loading state needed
  const isLabelLoading = false;
  const isOptionsLoading = false;

  // Use refs to avoid re-renders that cause phantom mouse events
  const labelInputRef = useRef<HTMLInputElement>(null);
  const optionInputRefs = useRef<{ [key: number]: HTMLInputElement | null }>({});
  const { isMenuOpen, menuPosition, openMenu, closeMenu } = useDragHandleMenu();
  const componentRef = useRef<HTMLDivElement>(null);

  // Track which option input should receive focus after an update
  const focusOptionIndexRef = useRef<number | null>(null);

  // Helper function to safely get editor node
  const getSafeEditorNode = () => {
    try {
      const pos = getPos();
      if (pos !== undefined && pos >= 0 && editor.state.doc.content.size > pos) {
        return editor.state.doc.nodeAt(pos);
      }
    } catch (error) {
      console.warn('🔍 [UnifiedFormField] Error accessing editor node:', error);
    }
    return null;
  };

  // After options array length changes, focus the requested option if any
  useEffect(() => {
    if (focusOptionIndexRef.current !== null) {
      const idx = focusOptionIndexRef.current;
      // Defer focus until the DOM is updated
      setTimeout(() => {
        const inputEl = optionInputRefs.current[idx];
        if (inputEl) {
          inputEl.focus();
          // Select the text to allow immediate typing
          inputEl.select();
        }
        focusOptionIndexRef.current = null;
      }, 0);
    }
  }, [node.attrs.options.length]);

  // Add logging for node attributes changes
  console.log('🔄 [UnifiedFormField] Component render:', {
    nodeId: node.attrs.id,
    type: fieldType,
    label: node.attrs.label,
    options: node.attrs.options,
    isEditable,
    allAttrs: node.attrs,
    timestamp: new Date().toISOString()
  });

  // Debug: Check if we can access the node directly from the editor
  const editorNode = getSafeEditorNode();
  console.log('🔍 [UnifiedFormField] Editor node check:', {
    nodeAttrs: node.attrs,
    editorNodeAttrs: editorNode?.attrs,
    match: JSON.stringify(node.attrs) === JSON.stringify(editorNode?.attrs),
    getPos: getPos(),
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

  // Ensure at least one blank option input exists on mount (for new nodes that missed defaults)
  useEffect(() => {
    if (isEditable && (node.attrs.options || []).length < 1) {
      const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
      updateAttributes({ ...currentAttrs, options: [""] });
    }
  }, []); // run once on mount

  // Track if we just updated attributes to avoid overwriting during sync
  const justUpdatedRef = useRef<{ label: boolean; options: boolean }>({ label: false, options: false });
  
  // Track if this is the initial mount to ensure proper sync on load
  const isInitialMountRef = useRef(true);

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

  // Sync input values when node attributes change (from outside)
  // Only sync if inputs are not focused to avoid interfering with user typing
  useEffect(() => {
    // Get the current values directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentLabel = editorNode?.attrs?.label || node.attrs.label || "";
    const currentOptions = editorNode?.attrs?.options || node.attrs.options || [];

    // Only sync if we haven't just updated and the values are different
    if (!justUpdatedRef.current.label && labelInputRef.current && currentLabel !== labelInputRef.current.value) {
      labelInputRef.current.value = currentLabel;
    }

    // Sync option inputs
    if (!justUpdatedRef.current.options) {
      currentOptions.forEach((option: string, index: number) => {
        const inputEl = optionInputRefs.current[index];
        if (inputEl && inputEl.value !== option) {
          inputEl.value = option;
        }
      });
    }

    // Reset the just updated flags
    justUpdatedRef.current = { label: false, options: false };
  }, [node.attrs.label, node.attrs.options, editor, getPos]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
       // Persist current label before moving focus
     if (labelInputRef.current) {
      const value = labelInputRef.current.value;
      if (value !== node.attrs.label) {
        const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
        updateAttributes({ ...currentAttrs, label: value });
      }
    }

    // Focus the first option input (deferred until after DOM updates)
    setTimeout(() => {
      const firstOptionInput = optionInputRefs.current[0];
      if (firstOptionInput) {
        firstOptionInput.focus();
      }
    }, 0);
    }
   
   // Handle Tab key in title input - move focus to first option input
   if (e.key === 'Tab' && !e.shiftKey) {
     e.preventDefault();
     
     // Persist current label before moving focus
     if (labelInputRef.current) {
       const value = labelInputRef.current.value;
       if (value !== node.attrs.label) {
         const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
         updateAttributes({ ...currentAttrs, label: value });
       }
     }

     // Focus the first option input (deferred until after DOM updates)
     setTimeout(() => {
       const firstOptionInput = optionInputRefs.current[0];
       if (firstOptionInput) {
         firstOptionInput.focus();
       }
     }, 0);
   }
  };

  const addOption = () => {
    const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
    const currentOptions = currentAttrs.options || [];
    const newOptions = [...currentOptions, `Option ${currentOptions.length + 1}`];

    updateAttributes({
      ...currentAttrs,
      options: newOptions,
    });
    // Focus the newly added option input after re-render
    focusOptionIndexRef.current = newOptions.length - 1;
  };

  const removeOption = (index: number) => {
    const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
    const currentOptions = currentAttrs.options || [];
    const newOptions = currentOptions.filter((_: string, i: number) => i !== index);

    updateAttributes({
      ...currentAttrs,
      options: newOptions,
    });
  };

  // Handle key interactions within each option input
  const handleOptionKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    // ENTER adds a new option below and focuses it
    if (e.key === 'Enter') {
      e.preventDefault();
      // Persist current option value before adding a new one
      const currentValue = (e.target as HTMLInputElement).value;
      const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
      const currentOptions = currentAttrs.options || [];
      if (currentOptions[index] !== currentValue) {
        const newOptions = [...currentOptions];
        newOptions[index] = currentValue;
        updateAttributes({ ...currentAttrs, options: newOptions });
      }
      
      addOption();
      
      return;
    }

    // TAB moves between option inputs and, from the last, exits the component
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      // Persist current option value before moving focus
      const currentValue = (e.target as HTMLInputElement).value;
      const currentAttrs2 = getSafeEditorNode()?.attrs || node.attrs;
      const opts = currentAttrs2.options || [];
      if (opts[index] !== currentValue) {
        const newOpts = [...opts];
        newOpts[index] = currentValue;
        updateAttributes({ ...currentAttrs2, options: newOpts });
      }
 
      // Defer focus until after possible re-render
      setTimeout(() => {
        const nextInput = optionInputRefs.current[index + 1];
        if (nextInput) {
          nextInput.focus();
        }
      }, 0);

      // If we are on the last option, move the cursor after this node (insert new block if needed)
      const pos = getPos();
      if (pos !== undefined) {
        const endOfNodePos = pos + node.nodeSize;
        const { state, dispatch } = editor.view;
        const paragraphNode = state.schema.nodes.paragraph;

        // If the document already has a node right after, just move the selection there
        const hasNext = state.doc.nodeAt(endOfNodePos);
        let tr = state.tr;

        if (!hasNext && paragraphNode) {
          tr = tr.insert(endOfNodePos, paragraphNode.create());
        }

        dispatch(tr.setSelection(TextSelection.create(tr.doc, endOfNodePos + 1)));
        editor.view.focus();
      }
    }
  };

  // Type-specific handlers
  const toggleOption = (option: string) => {
    const currentValues = node.attrs.selectedValues || [];
    const newValues = currentValues.includes(option)
      ? currentValues.filter((v: string) => v !== option)
      : [...currentValues, option];
    updateAttributes({ selectedValues: newValues });
  };

  const handleRadioChange = (value: string) => {
    updateAttributes({ selectedValue: value });
  };

  const handleDropdownChange = (value: string) => {
    updateAttributes({ selectedValue: value });
  };

  const handleMultiSelectChange = (selectedValues?: string[]) => {
    updateAttributes({ selectedValues: selectedValues || [] });
  };

  const handleOtherValueChange = (value: string) => {
    updateAttributes({ otherValue: value });
  };

  const QuestionLabel = () => {
    // Get the current label value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentLabel = editorNode?.attrs?.label || node.attrs.label || "";
    
    console.log('🏷️ [UnifiedFormField] QuestionLabel render:', {
      nodeAttrsLabel: node.attrs.label,
      editorNodeLabel: editorNode?.attrs?.label,
      currentLabel,
      isLabelLoading,
      pendingLabel: null, // No longer tracking pending label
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
                  console.log('🎯 [UnifiedFormField] Label onFocus:', {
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
                // No per-keystroke persistence; value saved on Tab navigation or blur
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

  const renderFieldSection = () => {
    // Get the current options value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentOptions = editorNode?.attrs?.options || node.attrs.options || [];
    
    console.log('🏷️ [UnifiedFormField] FieldSection render:', {
      type: fieldType,
      nodeAttrsOptions: node.attrs.options,
      editorNodeOptions: editorNode?.attrs?.options,
      currentOptions,
      isOptionsLoading,
      pendingOptions: null, // No longer tracking pending options
      isEditable,
      timestamp: new Date().toISOString()
    });

    return (
      <div className="space-y-3">
        {isEditable ? (
          <div className="space-y-2">
            {isOptionsLoading ? (
              <div className={cn(
                "animate-pulse bg-muted rounded-lg",
                "w-full px-4 py-3",
                "border border-dashed",
                "text-foreground/50 flex items-center"
              )}>
                <span className="text-sm">Saving options...</span>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 mb-3">
                  {/* Type-specific preview */}
                  {fieldType === 'checkboxes' && (
                    <div className="w-full border border-dashed rounded-md px-3 py-2 flex flex-wrap gap-2 cursor-default select-none text-muted-foreground bg-muted/30 opacity-70">
                      <div className="inline-flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-foreground/20 rounded"></div>
                        <span className="text-sm">Option</span>
                      </div>
                      <span className="flex-1" />
                    </div>
                  )}
                  {fieldType === 'dropdown' && (
                    <Select disabled>
                      <SelectTrigger className="border-dashed">
                        <SelectValue placeholder={node.attrs.placeholder || "Select an option"} />
                      </SelectTrigger>
                    </Select>
                  )}
                  {fieldType === 'multi-select' && (
                    <div className="w-full border border-dashed rounded-md px-3 py-2 flex flex-wrap gap-2 cursor-default select-none text-muted-foreground bg-muted/30 opacity-70">
                      <div className="inline-flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-foreground/20 rounded"></div>
                        <span className="text-sm">Option</span>
                      </div>
                      <span className="flex-1" />
                    </div>
                  )}
                  {fieldType === 'multiple-choice' && (
                    <div className="w-full border border-dashed rounded-md px-3 py-2 flex flex-wrap gap-2 cursor-default select-none text-muted-foreground bg-muted/30 opacity-70">
                      <div className="inline-flex items-center space-x-2">
                        <div className="w-4 h-4 border-2 border-foreground/20 rounded-full"></div>
                        <span className="text-sm">Option</span>
                      </div>
                      <span className="flex-1" />
                    </div>
                  )}
                </div>
                {currentOptions.map((option: string, index: number) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground w-8">{index + 1}.</span>
                    <Input
                      ref={(el) => {
                        optionInputRefs.current[index] = el;
                      }}
                      defaultValue={option}
                      onFocus={(e) => {
                        console.log('🎯 [UnifiedFormField] Option onFocus:', {
                          index,
                          currentValue: e.target.value,
                          timestamp: new Date().toISOString()
                        });
                      }}
                      // No per-keystroke persistence
                      onBlur={(e) => {
                        const value = e.target.value;
                        const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
                        const currentOptions = currentAttrs.options || [];
                        if (currentOptions[index] !== value) {
                          const newOptions = [...currentOptions];
                          newOptions[index] = value;
                          updateAttributes({ ...currentAttrs, options: newOptions });
                        }
                      }}
                      onKeyDown={(e) => handleOptionKeyDown(e, index)}
                      placeholder={`Option ${index + 1}`}
                      className={cn(
                        "flex-1 border-dashed",
                        "focus:border-primary"
                      )}
                    />
                    {currentOptions.length > 0 && (
                      <button
                        onClick={() => removeOption(index)}
                        className="text-destructive hover:text-destructive/80 text-sm cursor-pointer"
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
                <button
                  onClick={addOption}
                  className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary cursor-pointer"
                >
                  + Add option
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {fieldType === 'checkboxes' && (
              <>
                {currentOptions.map((option: string, index: number) => (
                  <div key={index} className="flex items-center space-x-2">
                    <Checkbox
                      id={`checkbox-${node.attrs.id}-${index}`}
                      checked={(node.attrs.selectedValues || []).includes(option)}
                      onCheckedChange={() => toggleOption(option)}
                    />
                    <Label htmlFor={`checkbox-${node.attrs.id}-${index}`} className="text-sm font-normal cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
                {node.attrs.allowOther && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={`checkbox-${node.attrs.id}-other`}
                      checked={!!node.attrs.otherValue}
                      onCheckedChange={(checked) => {
                        if (!checked) {
                          updateAttributes({ otherValue: "" });
                        }
                      }}
                    />
                    <Label htmlFor={`checkbox-${node.attrs.id}-other`} className="text-sm font-normal cursor-pointer">
                      Other:
                    </Label>
                    <Input
                      type="text"
                      value={node.attrs.otherValue || ""}
                      onChange={(e) => handleOtherValueChange(e.target.value)}
                      placeholder="Please specify..."
                      className="flex-1"
                    />
                  </div>
                )}
              </>
            )}
            {fieldType === 'dropdown' && (
              <Select
                value={node.attrs.selectedValue || ""}
                onValueChange={(value) => handleDropdownChange(value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={node.attrs.placeholder || "Select an option"} />
                </SelectTrigger>
                <SelectContent>
                  {currentOptions.map((option: string, index: number) => (
                    <SelectItem key={index} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {fieldType === 'multi-select' && (
              <MultiSelection
                value={node.attrs.selectedValues || []}
                options={currentOptions.map((option: string) => ({
                  label: option,
                  value: option
                }))}
                onValueSelected={handleMultiSelectChange}
                isLoading={false}
              />
            )}
            {fieldType === 'multiple-choice' && (
              <ToggleGroup
                type="single"
                value={node.attrs.selectedValue || ""}
                onValueChange={(value) => handleRadioChange(value)}
                variant="outline"
                className="w-fit"
              >
                {currentOptions.map((option: string, index: number) => (
                  <ToggleGroupItem
                    key={index}
                    value={option}
                    className="!flex-none h-8 px-3 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                  >
                    {option}
                  </ToggleGroupItem>
                ))}
                {node.attrs.allowOther && (
                  <div className="flex items-center space-x-2 w-full">
                    <ToggleGroupItem
                      value="__other__"
                      className="!flex-none h-8 px-3 text-sm font-medium transition-all duration-200 !bg-white data-[state=on]:!bg-gray-300 data-[state=on]:!text-gray-800"
                    >
                      Other:
                    </ToggleGroupItem>
                    <Input
                      type="text"
                      value={node.attrs.otherValue || ""}
                      onChange={(e) => handleOtherValueChange(e.target.value)}
                      placeholder="Please specify..."
                      className="flex-1"
                    />
                  </div>
                )}
              </ToggleGroup>
            )}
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
          {renderFieldSection()}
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
        {/* <UnifiedFormFieldMenu
          node={node}
          updateAttributes={updateAttributes}
        /> */}
      </DragHandleMenu>
    </>
  );
}; 