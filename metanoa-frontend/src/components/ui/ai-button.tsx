import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Sparkles, Loader2 } from "lucide-react";
import React from "react";
import { useAIAvailability } from "@/hooks/use-ai-availability";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface AIButtonProps extends React.ComponentProps<typeof Button> {
  className?: string;
  children: React.ReactNode;
  /**
   * Determines behavior when AI is not available:
   * - "normal": Shows normal button in primary color with no star
   * - "disabled": Shows disabled AI button with star but disabled
   */
  fallbackStyle?: "normal" | "disabled";
  /**
   * Shows loading state with spinner and disables the button
   * Used for dynamic loading states like "Generating...", "Creating...", etc.
   */
  loading?: boolean;
  /**
   * Custom loading text to display when loading is true
   * If not provided, will show the original children text
   */
  loadingText?: string;
}

/**
 * AI Button that handles multiple states:
 * - AI Available: Full AI button with star - Multicolored gradient
 * - AI Not Available Case 1: Normal button in primary color with no star
 * - AI Not Available Case 2: AI button multicolored with star but disabled
 * - AI Availability Loading: Initial loading state while hook is being called
 * - Action Loading: Dynamic loading state for operations like generating content
 */
export function AIButton({ 
  className, 
  children, 
  fallbackStyle = "normal", 
  loading = false,
  loadingText,
  ...props 
}: AIButtonProps) {
  const { isAvailable, isLoading } = useAIAvailability();

  // Handle action loading state (e.g., "Generating...", "Creating...")
  if (loading) {
    return (
      <Button
        className={cn(
          "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold shadow-lg hover:from-indigo-600 hover:to-pink-600 flex items-center gap-2 border-0",
          className
        )}
        disabled
        {...props}
      >
        <Loader2 className="w-4 h-4 animate-spin" />
        {loadingText || children}
      </Button>
    );
  }

  // Always show the full AI button first, then silently check availability
  // This prevents unwanted attention during loading
  if (isLoading) {
    return (
      <Button
        className={cn(
          "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold shadow-lg hover:from-indigo-600 hover:to-pink-600 flex items-center gap-2 border-0",
          className
        )}
        {...props}
      >
        <Sparkles className="w-4 h-4" />
        {children}
      </Button>
    );
  }

  // When AI is available, always show AI styling
  if (isAvailable) {
    return (
      <Button
        className={cn(
          "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold shadow-lg hover:from-indigo-600 hover:to-pink-600 flex items-center gap-2 border-0",
          className
        )}
        {...props}
      >
        <Sparkles className="w-4 h-4" />
        {children}
      </Button>
    );
  }

  // When AI is not available
  if (fallbackStyle === "disabled") {
    // Case 2: Show disabled AI button with star but disabled
    return (
      <div className="relative group">
        <Button
          className={cn(
            "bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold shadow-lg flex items-center gap-2 border-0 opacity-50 cursor-not-allowed",
            className
          )}
          disabled
          {...props}
        >
          <Sparkles className="w-4 h-4" />
          {children}
        </Button>
        {/* Custom tooltip that works with disabled buttons */}
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
          AI is not available
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
        </div>
      </div>
    );
  }

  // Case 1: Show normal button in primary color with no star
  return (
    <Button
      className={cn("flex items-center gap-2", className)}
      {...props}
    >
      {children}
    </Button>
  );
} 