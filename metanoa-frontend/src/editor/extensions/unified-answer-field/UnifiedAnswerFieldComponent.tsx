import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { TextSelection } from "@tiptap/pm/state";
import { useRef, useEffect } from "react";
import { DragHandleMenu, useDragHandleMenu } from "@/editor/components/drag-handle-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/editor/lib/utils";

export const UnifiedAnswerFieldComponent = ({ node, updateAttributes, editor, getPos }: NodeViewProps) => {
  const isEditable = editor.isEditable;
  const fieldType = node.attrs.type || "shortAnswer";
  
  // We no longer auto-save on every keystroke, so no loading state needed
  const isLabelLoading = false;
  const isAnswerLoading = false;

  // Use refs to avoid re-renders that cause phantom mouse events
  const labelInputRef = useRef<HTMLInputElement>(null);
  const answerInputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const { isMenuOpen, menuPosition, openMenu, closeMenu } = useDragHandleMenu();
  const componentRef = useRef<HTMLDivElement>(null);

  // Helper function to safely get editor node
  const getSafeEditorNode = () => {
    try {
      const pos = getPos();
      if (pos !== undefined && pos >= 0 && editor.state.doc.content.size > pos) {
        return editor.state.doc.nodeAt(pos);
      }
    } catch (error) {
      console.warn('🔍 [UnifiedAnswerField] Error accessing editor node:', error);
    }
    return null;
  };

  // Add logging for node attributes changes
  console.log('🔄 [UnifiedAnswerField] Component render:', {
    nodeId: node.attrs.id,
    fieldType,
    label: node.attrs.label,
    placeholder: node.attrs.placeholder,
    isEditable,
    allAttrs: node.attrs,
    timestamp: new Date().toISOString()
  });

  // Debug: Check if we can access the node directly from the editor
  const editorNode = getSafeEditorNode();
  console.log('🔍 [UnifiedAnswerField] Editor node check:', {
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

  // Track if we just updated attributes to avoid overwriting during sync
  const justUpdatedRef = useRef<{ label: boolean; answer: boolean }>({ label: false, answer: false });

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

  // Detect when loading is complete and reset loading states
  useEffect(() => {
    // Get the current label value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentLabel = editorNode?.attrs?.label || node.attrs.label || "";

    console.log('🔍 [UnifiedAnswerField] Label loading check:', {
      isLabelLoading,
      pendingLabel: null, // No longer tracking pending label
      nodeLabel: node.attrs.label,
      editorNodeLabel: editorNode?.attrs?.label,
      currentLabel,
      matches: true // No pending label to match
    });

    if (
      isLabelLoading &&
      false && // No longer tracking pending label
      currentLabel === "" // No pending label to match
    ) {
      console.log('✅ [UnifiedAnswerField] Label loading complete:', {
        pendingValue: null, // No longer tracking pending label
        nodeValue: node.attrs.label,
        editorNodeValue: editorNode?.attrs?.label,
        currentLabel
      });
      // setIsLabelLoading(false); // No longer tracking loading state
      // pendingLabelRef.current = null; // No longer tracking pending label
    }
  }, [node.attrs.label, isLabelLoading, editor, getPos]);

  // Fallback timeout to prevent stuck loading states
  useEffect(() => {
    if (isLabelLoading) {
      const timeout = setTimeout(() => {
        // setIsLabelLoading(false); // No longer tracking loading state
        // pendingLabelRef.current = null; // No longer tracking pending label
      }, 2000); // 2 second timeout

      return () => clearTimeout(timeout);
    }
  }, [isLabelLoading]);

  useEffect(() => {
    console.log('🔍 [UnifiedAnswerField] Answer loading check:', {
      isAnswerLoading,
      pendingAnswer: null, // No longer tracking pending answer
      nodePlaceholder: node.attrs.placeholder,
      nodeValue: node.attrs.value,
      expectedValue: isEditable ? node.attrs.placeholder : node.attrs.value,
      matches: true // No pending answer to match
    });

    if (
      isAnswerLoading &&
      false && // No longer tracking pending answer
      false // No pending answer to match
    ) {
      console.log('✅ [UnifiedAnswerField] Answer loading complete:', {
        pendingValue: null, // No longer tracking pending answer
        nodeValue: isEditable ? node.attrs.placeholder : node.attrs.value
      });
      // setIsAnswerLoading(false); // No longer tracking loading state
      // pendingAnswerRef.current = null; // No longer tracking pending answer
    }
  }, [node.attrs.placeholder, node.attrs.value, isAnswerLoading, isEditable]);

  // Fallback timeout to prevent stuck loading states for answer
  useEffect(() => {
    if (isAnswerLoading) {
      const timeout = setTimeout(() => {
        // setIsAnswerLoading(false); // No longer tracking loading state
        // pendingAnswerRef.current = null; // No longer tracking pending answer
      }, 2000); // 2 second timeout

      return () => clearTimeout(timeout);
    }
  }, [isAnswerLoading]);

  // Sync input values when node attributes change (from outside)
  // Only sync when inputs are not focused to avoid interfering with user typing
  useEffect(() => {
    // Get the current values directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentLabel = editorNode?.attrs?.label || node.attrs.label || "";
    const currentAnswer = isEditable 
      ? (editorNode?.attrs?.placeholder || node.attrs.placeholder || "")
      : (editorNode?.attrs?.value || node.attrs.value || "");

    console.log('🔄 [UnifiedAnswerField] useEffect triggered:', {
      nodeLabel: node.attrs.label,
      editorNodeLabel: editorNode?.attrs?.label,
      currentLabel,
      nodeAnswer: isEditable ? node.attrs.placeholder : node.attrs.value,
      editorNodeAnswer: isEditable ? editorNode?.attrs?.placeholder : editorNode?.attrs?.value,
      currentAnswer,
      isEditable,
      activeElement: document.activeElement?.tagName,
      labelInputFocused: document.activeElement === labelInputRef.current,
      answerInputFocused: document.activeElement === answerInputRef.current,
      justUpdatedLabel: justUpdatedRef.current.label,
      justUpdatedAnswer: justUpdatedRef.current.answer,
      timestamp: new Date().toISOString()
    });

    // Only sync label if we didn't just update it ourselves (or on initial mount)
    if (labelInputRef.current && 
        labelInputRef.current.value !== currentLabel &&
        document.activeElement !== labelInputRef.current &&
        (!justUpdatedRef.current.label || isInitialMountRef.current)) {
      console.log('🔄 [UnifiedAnswerField] Syncing label input:', {
        from: labelInputRef.current.value,
        to: currentLabel,
        reason: isInitialMountRef.current ? 'initial mount' : 'external update'
      });
      labelInputRef.current.value = currentLabel;
    }

    // Only sync answer if we didn't just update it ourselves (or on initial mount)
    if (answerInputRef.current && 
        answerInputRef.current.value !== currentAnswer &&
        document.activeElement !== answerInputRef.current &&
        (!justUpdatedRef.current.answer || isInitialMountRef.current)) {
      console.log('🔄 [UnifiedAnswerField] Syncing answer input:', {
        from: answerInputRef.current.value,
        to: currentAnswer,
        reason: isInitialMountRef.current ? 'initial mount' : 'external update'
      });
      answerInputRef.current.value = currentAnswer;
    }

    // Reset the just updated flags after a short delay
    if (justUpdatedRef.current.label || justUpdatedRef.current.answer) {
      const timeout = setTimeout(() => {
        justUpdatedRef.current = { label: false, answer: false };
      }, 100);
      return () => clearTimeout(timeout);
    }

    // Mark initial mount as complete
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
    }
  }, [node.attrs.label, node.attrs.placeholder, node.attrs.value, isEditable, editor, getPos]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      console.log('🎯 [UnifiedAnswerField] Label onFocus:', {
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

      // Focus the answer input
      setTimeout(() => {
        if (answerInputRef.current) {
          answerInputRef.current.focus();
          if (fieldType === "shortAnswer") {
            (answerInputRef.current as HTMLInputElement).select();
          }
        }
      }, 0);
    } else if (e.key === "Tab") {
      e.preventDefault();
      console.log('🎯 [UnifiedAnswerField] Label onFocus:', {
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

      // Focus the answer input
      setTimeout(() => {
        if (answerInputRef.current) {
          answerInputRef.current.focus();
          if (fieldType === "shortAnswer") {
            (answerInputRef.current as HTMLInputElement).select();
          }
        }
      }, 0);
    }
  };

  const handleAnswerKeyDown = (e: React.KeyboardEvent) => {
    // Handle Enter key in answer input - move focus to next element
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Persist current answer before moving focus
      if (answerInputRef.current) {
        const value = answerInputRef.current.value;
        const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
        if (isEditable) {
          if (currentAttrs.placeholder !== value) {
            updateAttributes({ ...currentAttrs, placeholder: value });
          }
        } else {
          if (currentAttrs.value !== value) {
            updateAttributes({ ...currentAttrs, value: value });
          }
        }
      }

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

    // Handle Tab key in answer input - move focus to next element
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      
      // Persist current answer before moving focus
      if (answerInputRef.current) {
        const value = answerInputRef.current.value;
        const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
        if (isEditable) {
          if (currentAttrs.placeholder !== value) {
            updateAttributes({ ...currentAttrs, placeholder: value });
          }
        } else {
          if (currentAttrs.value !== value) {
            updateAttributes({ ...currentAttrs, value: value });
          }
        }
      }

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

  const QuestionLabel = () => {
    // Get the current label value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentLabel = editorNode?.attrs?.label || node.attrs.label || "";
    
    console.log('🏷️ [UnifiedAnswerField] QuestionLabel render:', {
      nodeAttrsLabel: node.attrs.label,
      editorNodeLabel: editorNode?.attrs?.label,
      currentLabel,
      isLabelLoading,
      pendingLabel: null, // No longer tracking pending label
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
                  console.log('🎯 [UnifiedAnswerField] Label onFocus:', {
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

  const AnswerInput = () => {
    // Get the current answer value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentAnswer = isEditable 
      ? (editorNode?.attrs?.placeholder || node.attrs.placeholder || "")
      : (editorNode?.attrs?.value || node.attrs.value || "");
    
    console.log('🏷️ [UnifiedAnswerField] AnswerInput render:', {
      nodeAttrsAnswer: isEditable ? node.attrs.placeholder : node.attrs.value,
      editorNodeAnswer: isEditable ? editorNode?.attrs?.placeholder : editorNode?.attrs?.value,
      currentAnswer,
      isAnswerLoading,
      pendingAnswer: null, // No longer tracking pending answer
      isEditable,
      timestamp: new Date().toISOString()
    });

    const isLongAnswer = fieldType === "longAnswer";

    return (
      <div className="space-y-3">
        {isEditable ? (
          <div className="space-y-2">
            {isAnswerLoading ? (
              <div className={cn(
                "animate-pulse bg-muted rounded-lg",
                "w-full px-4 py-3",
                "border border-dashed",
                "text-foreground/50 flex items-center"
              )}>
                <span className="text-sm">Saving answer...</span>
              </div>
            ) : (
              <div className="relative">
                {isLongAnswer ? (
                  <Textarea
                    ref={answerInputRef as React.RefObject<HTMLTextAreaElement>}
                    defaultValue={currentAnswer}
                    onFocus={(e) => {
                      console.log('🎯 [UnifiedAnswerField] Answer onFocus:', {
                        currentValue: e.target.value,
                        nodeAnswer: isEditable ? node.attrs.placeholder : node.attrs.value,
                        timestamp: new Date().toISOString()
                      });
                    }}
                    // No per-keystroke persistence; value saved on Tab navigation
                    onBlur={(e) => {
                      const value = e.target.value;
                      const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
                      if (isEditable) {
                        if (currentAttrs.placeholder !== value) {
                          updateAttributes({ ...currentAttrs, placeholder: value });
                        }
                      } else {
                        if (currentAttrs.value !== value) {
                          updateAttributes({ ...currentAttrs, value: value });
                        }
                      }
                    }}
                    onKeyDown={handleAnswerKeyDown}
                    placeholder="Enter your answer here..."
                    className={cn(
                      "min-h-[120px] resize-none",
                      "border-dashed",
                      "focus:border-primary"
                    )}
                  />
                ) : (
                  <Input
                    ref={answerInputRef as React.RefObject<HTMLInputElement>}
                    defaultValue={currentAnswer}
                    onFocus={(e) => {
                      console.log('🎯 [UnifiedAnswerField] Answer onFocus:', {
                        currentValue: e.target.value,
                        nodeAnswer: isEditable ? node.attrs.placeholder : node.attrs.value,
                        timestamp: new Date().toISOString()
                      });
                    }}
                    // No per-keystroke persistence; value saved on Tab navigation
                    onBlur={(e) => {
                      const value = e.target.value;
                      const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
                      if (isEditable) {
                        if (currentAttrs.placeholder !== value) {
                          updateAttributes({ ...currentAttrs, placeholder: value });
                        }
                      } else {
                        if (currentAttrs.value !== value) {
                          updateAttributes({ ...currentAttrs, value: value });
                        }
                      }
                    }}
                    onKeyDown={handleAnswerKeyDown}
                    placeholder="Enter your answer here..."
                    className={cn(
                      "border-dashed",
                      "focus:border-primary"
                    )}
                  />
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {isLongAnswer ? (
              <div className={cn(
                "min-h-[120px] p-4",
                "border border-border rounded-lg",
                "bg-muted/30",
                "text-foreground"
              )}>
                {node.attrs.value || "No answer provided"}
              </div>
            ) : (
              <div className={cn(
                "p-4",
                "border border-border rounded-lg",
                "bg-muted/30",
                "text-foreground"
              )}>
                {node.attrs.value || "No answer provided"}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const DefaultAnswer = () => (
    <div className="space-y-2">
      <div className={cn(
        "p-4",
        "border border-border rounded-lg",
        "bg-muted/30",
        "text-foreground"
      )}>
        {node.attrs.defaultAnswer || "Default answer"}
      </div>
    </div>
  );

  return (
    <>
      <NodeViewWrapper 
        ref={componentRef}
        className={cn(
          // Remove the opacity effect completely
          // node.attrs.hidden && "opacity-50",
          "group"
        )}
      >
        <div 
          className="mb-4"
        >
          <QuestionLabel />
          <AnswerInput />
          {!isEditable && node.attrs.hasDefaultAnswer && <DefaultAnswer />}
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
        {/* <UnifiedAnswerFieldMenu
          node={node}
          updateAttributes={updateAttributes}
        /> */}
      </DragHandleMenu>
    </>
  );
}; 