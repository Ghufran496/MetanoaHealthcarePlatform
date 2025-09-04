import React from 'react'
import { Trash2, Plus, GripVertical } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/editor/lib/utils'
import { useTranslation } from 'react-i18next'

interface FormFieldControlsProps {
  onDelete?: () => void
  onAddElement?: () => void
  onDragStart?: (e: React.MouseEvent) => void
  className?: string
  show?: boolean
}

export function FormFieldControls({
  
  onDelete,
  onAddElement,
  onDragStart,
  className,
  show = false
}: FormFieldControlsProps) {
  const { t } = useTranslation()
  return (
    <div
      className={cn(
        "absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full flex flex-col gap-1 pr-2 opacity-0 transition-opacity duration-200",
        show && "opacity-100",
        className
      )}
    >
      {/* Drag Handle */}
      <Button
        variant="ghost"
        size="sm"
        className="h-6 w-6 p-0 cursor-grab active:cursor-grabbing hover:bg-muted"
        onMouseDown={onDragStart}
        draggable
        title={t("editor.drag_to_reorder", "Drag to reorder")}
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
        title={t("editor.delete_field", "Delete field")}
      >
        <Trash2 className="h-3 w-3" />
      </Button>
    </div>
  )
}
