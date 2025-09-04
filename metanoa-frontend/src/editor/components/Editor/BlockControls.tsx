import React from 'react'
import { Trash2, Plus, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/editor/lib/utils'
import { useTranslation } from 'react-i18next'

interface BlockControlsProps {
  onDelete?: () => void
  onAddElement?: () => void
  onDragStart?: (e: React.MouseEvent) => void
  className?: string
  show?: boolean
  position?: { top: number; left: number }
}

export function BlockControls({
  
  onDelete,
  onAddElement,
  onDragStart,
  className,
  show = false,
  position
}: BlockControlsProps) {
  const { t } = useTranslation()
  if (!show) return null

  return (
    <div
      className={cn(
        "fixed z-50 flex flex-col gap-1 bg-background border rounded-md shadow-lg p-1",
        className
      )}
      style={{
        top: position?.top || 0,
        left: (position?.left || 0) - 60, // Position to the left of the block
      }}
    >
      {/* Drag Handle */}
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 cursor-grab active:cursor-grabbing hover:bg-muted"
        onMouseDown={onDragStart}
        draggable
        title={t("editor.drag_to_reorder", "Drag to reorder")} aria-label={t("editor.drag_to_reorder", "Drag to reorder")}
      >
        <GripVertical className="h-3 w-3 text-muted-foreground" />
      </Button>

      {/* Add Element */}
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 hover:bg-blue-50 hover:text-blue-600"
        onClick={onAddElement}
        title={t("editor.add_element", "Add element")}
      >
        <Plus className="h-3 w-3" />
      </Button>

      {/* Delete */}
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600"
        onClick={onDelete}
        title={t("editor.delete_block", "Delete block")}
      >
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  )
}
