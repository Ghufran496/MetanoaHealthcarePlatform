import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'

export interface BlockControlsOptions {
  onDelete?: (pos: number) => void
  onAddElement?: (pos: number) => void
  onDragStart?: (pos: number) => void
}

export const BlockControlsExtension = Extension.create<BlockControlsOptions>({
  name: 'blockControls',

  addOptions() {
    return {
      onDelete: undefined,
      onAddElement: undefined,
      onDragStart: undefined,
    }
  },

  addGlobalAttributes() {
    return [
      {
        types: ['paragraph', 'heading', 'bulletList', 'orderedList', 'taskList', 'blockquote', 'codeBlock'],
        attributes: {
          'data-block-controls': {
            default: true,
            renderHTML: () => ({
              'data-block-controls': 'true',
            }),
          },
        },
      },
    ]
  },

  onCreate() {
    // Add CSS for block controls
    const style = document.createElement('style')
    style.id = 'block-controls-styles'
    style.textContent = `
      .ProseMirror [data-block-controls="true"] {
        position: relative;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        margin: 8px 0;
        background: #fafafa;
        padding: 12px;
        padding-top: 32px;
      }
      
      .ProseMirror [data-block-controls="true"]::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        right: 0;
        height: 2px;
        background-color: #3b82f6;
        border-radius: 8px 8px 0 0;
      }
      
      .block-controls {
        position: absolute;
        top: 6px;
        right: 6px;
        display: flex !important;
        flex-direction: row;
        gap: 2px;
        background: white;
        border: 1px solid #e2e8f0;
        border-radius: 4px;
        padding: 2px;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        z-index: 50;
      }
      
      .block-control-btn {
        width: 20px;
        height: 20px;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 3px;
        color: #64748b;
        transition: all 0.2s;
      }
      
      .block-control-btn:hover {
        background-color: #f1f5f9;
        transform: scale(1.05);
      }
      
      .block-control-btn.drag-handle {
        cursor: grab;
        color: #6b7280;
      }
      
      .block-control-btn.drag-handle:active {
        cursor: grabbing;
      }
      
      .block-control-btn.drag-handle:hover {
        background-color: #f3f4f6;
        color: #374151;
      }
      
      .block-control-btn.add-btn {
        color: #3b82f6;
      }
      
      .block-control-btn.add-btn:hover {
        background-color: #eff6ff;
        color: #2563eb;
      }
      
      .block-control-btn.delete-btn {
        color: #ef4444;
      }
      
      .block-control-btn.delete-btn:hover {
        background-color: #fef2f2;
        color: #dc2626;
      }
      
      /* Remove default margins from block elements to prevent height issues */
      .ProseMirror [data-block-controls="true"] p,
      .ProseMirror [data-block-controls="true"] h1,
      .ProseMirror [data-block-controls="true"] h2,
      .ProseMirror [data-block-controls="true"] h3,
      .ProseMirror [data-block-controls="true"] h4,
      .ProseMirror [data-block-controls="true"] h5,
      .ProseMirror [data-block-controls="true"] h6,
      .ProseMirror [data-block-controls="true"] ul,
      .ProseMirror [data-block-controls="true"] ol,
      .ProseMirror [data-block-controls="true"] blockquote,
      .ProseMirror [data-block-controls="true"] pre {
        margin: 0 !important;
      }
      
      /* Ensure the editor container doesn't grow unnecessarily */
      .ProseMirror {
        overflow: visible;
      }
    `
    
    // Remove existing styles if they exist
    const existingStyle = document.getElementById('block-controls-styles')
    if (existingStyle) {
      existingStyle.remove()
    }
    
    document.head.appendChild(style)
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: new PluginKey('blockControlsPlugin'),
        view: (editorView) => {
          const addControlsToBlocks = () => {
            const blocks = editorView.dom.querySelectorAll('[data-block-controls="true"]')
            
            blocks.forEach((block, index) => {
              // Skip if controls already exist
              if (block.querySelector('.block-controls')) {
                return
              }
              
              const controlsContainer = document.createElement('div')
              controlsContainer.className = 'block-controls'
              
              // Create drag handle
              const dragHandle = document.createElement('button')
              dragHandle.className = 'block-control-btn drag-handle'
              dragHandle.title = 'Drag to reorder'
              dragHandle.innerHTML = `
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="9" cy="12" r="1"/>
                  <circle cx="9" cy="5" r="1"/>
                  <circle cx="9" cy="19" r="1"/>
                  <circle cx="15" cy="12" r="1"/>
                  <circle cx="15" cy="5" r="1"/>
                  <circle cx="15" cy="19" r="1"/>
                </svg>
              `
              
              // Create add button
              const addButton = document.createElement('button')
              addButton.className = 'block-control-btn add-btn'
              addButton.title = 'Add element'
              addButton.innerHTML = `
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              `
              addButton.addEventListener('click', (e) => {
                e.preventDefault()
                e.stopPropagation()
                this.options.onAddElement?.(index)
              })
              
              // Create delete button
              const deleteButton = document.createElement('button')
              deleteButton.className = 'block-control-btn delete-btn'
              deleteButton.title = 'Delete block'
              deleteButton.innerHTML = `
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <polyline points="3,6 5,6 21,6"></polyline>
                  <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                </svg>
              `
              deleteButton.addEventListener('click', (e) => {
                e.preventDefault()
                e.stopPropagation()
                
                // Find the position of this block in the document
                const pos = editorView.posAtDOM(block, 0)
                const node = editorView.state.doc.nodeAt(pos)
                
                if (node && pos !== null) {
                  const tr = editorView.state.tr
                  tr.delete(pos, pos + node.nodeSize)
                  editorView.dispatch(tr)
                }
              })
              
              controlsContainer.appendChild(dragHandle)
              controlsContainer.appendChild(addButton)
              controlsContainer.appendChild(deleteButton)
              
              block.appendChild(controlsContainer)
            })
          }
          
          // Add controls initially with a small delay
          setTimeout(addControlsToBlocks, 50)
          
          return {
            update: () => {
              // Re-add controls when content changes with a small delay
              setTimeout(addControlsToBlocks, 50)
            },
            destroy: () => {
              // Clean up styles when extension is destroyed
              const style = document.getElementById('block-controls-styles')
              if (style) {
                style.remove()
              }
            }
          }
        }
      })
    ]
  },

  onDestroy() {
    // Clean up styles when extension is destroyed
    const style = document.getElementById('block-controls-styles')
    if (style) {
      style.remove()
    }
  }
})
