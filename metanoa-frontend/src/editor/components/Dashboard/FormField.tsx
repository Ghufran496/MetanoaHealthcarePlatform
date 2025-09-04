import React, { useState } from 'react'
import { FormFieldControls } from './FormFieldControls'
import { cn } from '@/editor/lib/utils'

interface FormFieldProps {
  children: React.ReactNode
  onDelete?: () => void
  onAddElement?: () => void
  onDragStart?: (e: React.MouseEvent) => void
  className?: string
  id?: string
}

export function FormField({ 
  children, 
  onDelete, 
  onAddElement, 
  onDragStart, 
  className,
  id 
}: FormFieldProps) {
  const [isHovered, setIsHovered] = useState(false)

  return (
    <div 
      className={cn(
        "relative group transition-all duration-200 rounded-lg",
        isHovered && "bg-muted/20",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-field-id={id}
    >
      <FormFieldControls
        onDelete={onDelete}
        onAddElement={onAddElement}
        onDragStart={onDragStart}
        show={isHovered}
      />
      
      <div className="relative">
        {children}
      </div>
      
      {/* Hover indicator line */}
      {isHovered && (
        <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-blue-500 rounded-full" />
      )}
    </div>
  )
}
