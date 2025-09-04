import { AlertTriangle, RefreshCw, Home } from "lucide-react"
import { cn } from "@/editor/lib/utils"
import { Button } from "@/components/ui/button"

interface ErrorDisplayProps {
  title?: string
  message: string
  onRetry?: () => void
  onGoHome?: () => void
  className?: string
  variant?: 'default' | 'minimal' | 'fullscreen'
  showIcon?: boolean
}

export function ErrorDisplay({
  title = "Something went wrong",
  message,
  onRetry,
  onGoHome,
  className,
  variant = 'default',
  showIcon = true
}: ErrorDisplayProps) {
  const isFullscreen = variant === 'fullscreen'
  const isMinimal = variant === 'minimal'

  const content = (
    <div className={cn(
      "flex flex-col items-center justify-center text-center",
      isFullscreen ? "min-h-screen p-8" : "p-6",
      isMinimal ? "gap-2" : "gap-4",
      className
    )}>
      {showIcon && !isMinimal && (
        <div className="text-red-500 mb-2">
          <AlertTriangle className={cn(
            isFullscreen ? "h-16 w-16" : "h-12 w-12"
          )} />
        </div>
      )}
      
      {!isMinimal && (
        <h3 className={cn(
          "font-semibold text-gray-900",
          isFullscreen ? "text-2xl" : "text-lg"
        )}>
          {title}
        </h3>
      )}
      
      <p className={cn(
        "text-gray-600 max-w-md",
        isMinimal ? "text-sm" : "text-base"
      )}>
        {message}
      </p>
      
      {(onRetry || onGoHome) && !isMinimal && (
        <div className="flex gap-3 mt-2">
          {onRetry && (
            <Button 
              onClick={onRetry}
              variant="outline"
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          )}
          {onGoHome && (
            <Button 
              onClick={onGoHome}
              className="gap-2"
            >
              <Home className="h-4 w-4" />
              Go Home
            </Button>
          )}
        </div>
      )}
    </div>
  )

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 bg-white z-50 flex items-center justify-center">
        {content}
      </div>
    )
  }

  return content
}

// Inline error for forms and small spaces
export function InlineError({ message, className }: { message: string; className?: string }) {
  return (
    <div className={cn(
      "flex items-center gap-2 text-red-600 text-sm",
      className
    )}>
      <AlertTriangle className="h-4 w-4 flex-shrink-0" />
      <span>{message}</span>
    </div>
  )
}
