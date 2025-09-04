import { type LucideIcon } from "lucide-react"
import { cn } from "@/editor/lib/utils"
import { Button } from "@/components/ui/button"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: {
    container: "py-8",
    icon: "h-8 w-8",
    title: "text-lg",
    description: "text-sm"
  },
  md: {
    container: "py-12",
    icon: "h-12 w-12",
    title: "text-xl",
    description: "text-base"
  },
  lg: {
    container: "py-16",
    icon: "h-16 w-16",
    title: "text-2xl",
    description: "text-lg"
  }
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className,
  size = 'md'
}: EmptyStateProps) {
  const sizes = sizeClasses[size]

  return (
    <div className={cn(
      "flex flex-col items-center justify-center text-center",
      sizes.container,
      className
    )}>
      {Icon && (
        <div className="text-gray-400 mb-4">
          <Icon className={sizes.icon} />
        </div>
      )}
      
      <h3 className={cn(
        "font-semibold text-gray-900 mb-2",
        sizes.title
      )}>
        {title}
      </h3>
      
      <p className={cn(
        "text-gray-600 max-w-md mb-6",
        sizes.description
      )}>
        {description}
      </p>
      
      {actionLabel && onAction && (
        <Button onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
