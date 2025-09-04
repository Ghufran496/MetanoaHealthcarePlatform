import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { TextSelection } from "@tiptap/pm/state";
import { useRef, useEffect} from "react";
import { DragHandleMenu, useDragHandleMenu } from "@/editor/components/drag-handle-menu";
// import { LabelMenu } from "./LabelMenu";
import { Input } from "@/components/ui/input";
import { cn } from "@/editor/lib/utils";

export const LabelComponent = ({ node, updateAttributes, editor, getPos }: NodeViewProps) => {
  const isEditable = editor.isEditable;
  
  // We no longer auto-save on every keystroke, so no loading state needed
  const isLabelLoading = false;

  // Use refs to avoid re-renders that cause phantom mouse events
  const labelInputRef = useRef<HTMLInputElement>(null);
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
      console.warn('🔍 [Label] Error accessing editor node:', error);
    }
    return null;
  };

  // Add logging for node attributes changes
  console.log('🔄 [Label] Component render:', {
    nodeId: node.attrs.id,
    text: node.attrs.text,
    isEditable,
    allAttrs: node.attrs,
    timestamp: new Date().toISOString()
  });

  // Debug: Check if we can access the node directly from the editor
  const editorNode = getSafeEditorNode();
  console.log('🔍 [Label] Editor node check:', {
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
  const justUpdatedRef = useRef<{ label: boolean }>({ label: false });
  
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
    // Get the current text value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentText = editorNode?.attrs?.text || node.attrs.text || "";
    
    console.log('🔍 [Label] Label loading check:', {
      isLabelLoading,
      pendingLabel: null, // No longer tracking pending label
      nodeText: node.attrs.text,
      editorNodeText: editorNode?.attrs?.text,
      currentText,
      matches: true // No pending label to match
    });
    
    if (
      isLabelLoading &&
      false && // No longer tracking pending label
      currentText === "" // No pending label to match
    ) {
      console.log('✅ [Label] Label loading complete:', {
        pendingValue: null, // No longer tracking pending label
        nodeValue: node.attrs.text,
        editorNodeValue: editorNode?.attrs?.text,
        currentText
      });
      // setIsLabelLoading(false); // No longer tracking loading state
      // pendingLabelRef.current = null; // No longer tracking pending label
    }
  }, [node.attrs.text, isLabelLoading, editor, getPos]);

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

  // Sync input values when node attributes change (from outside)
  // Only sync when inputs are not focused to avoid interfering with user typing
  useEffect(() => {
    // Get the current values directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentText = editorNode?.attrs?.text || node.attrs.text || "";
    
    console.log('🔄 [Label] useEffect triggered:', {
      nodeText: node.attrs.text,
      editorNodeText: editorNode?.attrs?.text,
      currentText,
      isEditable,
      activeElement: document.activeElement?.tagName,
      labelInputFocused: document.activeElement === labelInputRef.current,
      justUpdatedLabel: justUpdatedRef.current.label,
      timestamp: new Date().toISOString()
    });

    // Only sync label if we didn't just update it ourselves (or on initial mount)
    if (labelInputRef.current && 
        labelInputRef.current.value !== currentText &&
        document.activeElement !== labelInputRef.current &&
        (!justUpdatedRef.current.label || isInitialMountRef.current)) {
      console.log('🔄 [Label] Syncing label input:', {
        from: labelInputRef.current.value,
        to: currentText,
        reason: isInitialMountRef.current ? 'initial mount' : 'external update'
      });
      labelInputRef.current.value = currentText;
    }

    // Reset the just updated flags after a short delay
    if (justUpdatedRef.current.label) {
      setTimeout(() => {
        justUpdatedRef.current.label = false;
      }, 100);
    }

    // Mark initial mount as complete
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
    }
  }, [node.attrs.text, editor, getPos]);

  // Log component lifecycle
  useEffect(() => {
    console.log('🚀 [Label] Component mounted/updated:', {
      nodeId: node.attrs.id,
      text: node.attrs.text,
      timestamp: new Date().toISOString()
    });
    
    return () => {
      console.log('💀 [Label] Component cleanup:', {
        nodeId: node.attrs.id,
        text: node.attrs.text,
        timestamp: new Date().toISOString()
      });
    };
  }, [node.attrs.id, node.attrs.text]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Persist current text before moving focus
      if (labelInputRef.current) {
        const value = labelInputRef.current.value;
        if (value !== node.attrs.text) {
          const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
          updateAttributes({ ...currentAttrs, text: value });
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
   
    // Handle Tab key in text input - move focus to next element
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      
      // Persist current text before moving focus
      if (labelInputRef.current) {
        const value = labelInputRef.current.value;
        if (value !== node.attrs.text) {
          const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
          updateAttributes({ ...currentAttrs, text: value });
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

  const getSizeClasses = (size: string) => {
    switch (size) {
      case 'small':
        return 'text-sm font-medium leading-relaxed';
      case 'medium':
        return 'text-base font-semibold leading-relaxed';
      case 'large':
        return 'text-xl font-semibold leading-relaxed';
      case 'xlarge':
        return 'text-2xl font-bold leading-relaxed';
      default:
        return 'text-base font-semibold leading-relaxed'; // Default to medium size with bold
    }
  };

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'primary':
        return 'text-primary';
      case 'secondary':
        return 'text-muted-foreground';
      case 'success':
        return 'text-green-600 dark:text-green-400';
      case 'warning':
        return 'text-yellow-600 dark:text-yellow-400';
      case 'danger':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-foreground';
    }
  };

  const getAlignmentClasses = (alignment: string) => {
    switch (alignment) {
      case 'center':
        return 'text-center';
      case 'right':
        return 'text-right';
      default:
        return 'text-left';
    }
  };

  const LabelText = () => {
    // Get the current text value directly from the editor state
    const editorNode = getSafeEditorNode();
    const currentText = editorNode?.attrs?.text || node.attrs.text || "";
    
    console.log('🏷️ [Label] LabelText render:', {
      nodeAttrsText: node.attrs.text,
      editorNodeText: editorNode?.attrs?.text,
      currentText,
      isLabelLoading,
      pendingText: null, // No longer tracking pending text
      timestamp: new Date().toISOString()
    });

    return (
      <div className={cn(
        "w-full", // Add some vertical padding
        getAlignmentClasses(node.attrs.alignment || 'left')
      )}>
        {isEditable ? (
          <div className="relative">
            {isLabelLoading ? (
              <div className={cn(
                "animate-pulse bg-muted h-8 rounded w-full",
                "px-0 text-lg font-semibold",
                "bg-transparent border-0 shadow-none",
                "text-foreground/50 flex items-center"
              )}>
                <span className="text-sm">Saving text...</span>
              </div>
            ) : (
              <Input
                ref={labelInputRef}
                defaultValue={currentText}
                onFocus={(e) => {
                  console.log('🎯 [Label] Text onFocus:', {
                    currentValue: e.target.value,
                    nodeText: node.attrs.text,
                    timestamp: new Date().toISOString()
                  });
                }}
                onBlur={(e) => {
                  console.log('🎯 [Label] Text onBlur:', {
                    currentValue: e.target.value,
                    nodeText: node.attrs.text,
                    timestamp: new Date().toISOString()
                  });
                  
                  // Save the current value when input loses focus
                  const value = e.target.value;
                  if (value !== node.attrs.text) {
                    const currentAttrs = getSafeEditorNode()?.attrs || node.attrs;
                    updateAttributes({ ...currentAttrs, text: value });
                    justUpdatedRef.current.label = true;
                  }
                }}
                // No per-keystroke persistence; value saved on Tab/Enter navigation
                placeholder="Enter label text"
                onKeyDown={handleKeyDown}
                className={cn(
                  "border-0 shadow-none bg-transparent",
                  "focus-visible:ring-0",
                  "text-foreground", // Ensure text is fully black
                  "placeholder:text-foreground/70", // Make placeholder darker and more visible
                  "dark:text-foreground",
                  "dark:placeholder:text-foreground/70", // Make dark mode placeholder darker too
                  "px-0", // Remove default input padding
                  getSizeClasses(node.attrs.size || 'medium'),
                  getColorClasses(node.attrs.color || 'default'),
                  getAlignmentClasses(node.attrs.alignment || 'left')
                )}
              />
            )}
          </div>
        ) : (
          <div className={cn(
            // "", // Add consistent padding
            getSizeClasses(node.attrs.size || 'medium'),
            getColorClasses(node.attrs.color || 'default'),
            getAlignmentClasses(node.attrs.alignment || 'left')
          )}>
            {node.attrs.text}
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
          <LabelText />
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
        {/* <LabelMenu
          node={node}
          updateAttributes={updateAttributes}
        /> */}
      </DragHandleMenu>
    </>
  );
}; 
