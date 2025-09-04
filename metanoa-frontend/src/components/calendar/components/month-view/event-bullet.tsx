import { cn } from "@/lib/utils";
import { getEventColorClass } from "../../styles/event-colors";

import type { TEventColor } from "../../interfaces";

interface IProps {
  color: TEventColor;
  className?: string;
}

export function EventBullet({ color, className }: IProps) {
  const colorClass = getEventColorClass(color);
  
  return (
    <div
      className={cn(
        "h-2 w-2 rounded-full",
        // Extract background color from the full color class
        colorClass.includes("bg-blue-50") ? "bg-blue-500" :
        colorClass.includes("bg-green-50") ? "bg-green-500" :
        colorClass.includes("bg-red-50") ? "bg-red-500" :
        colorClass.includes("bg-yellow-50") ? "bg-yellow-500" :
        colorClass.includes("bg-purple-50") ? "bg-purple-500" :
        colorClass.includes("bg-orange-50") ? "bg-orange-500" :
        colorClass.includes("bg-gray-50") ? "bg-gray-500" : "bg-gray-500",
        className
      )}
    />
  );
} 