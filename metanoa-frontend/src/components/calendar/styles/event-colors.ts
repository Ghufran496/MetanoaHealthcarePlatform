// Shared color system for calendar events
// Based on agenda view styling for consistency across all views

export const eventColorClasses = {
  blue: "border-blue-200 bg-blue-50 text-blue-900",
  green: "border-green-200 bg-green-50 text-green-900",
  red: "border-red-200 bg-red-50 text-red-900",
  yellow: "border-yellow-200 bg-yellow-50 text-yellow-900",
  purple: "border-purple-200 bg-purple-50 text-purple-900",
  orange: "border-orange-200 bg-orange-50 text-orange-900",
  gray: "border-gray-200 bg-gray-50 text-gray-900",
} as const;

export type EventColor = keyof typeof eventColorClasses;

// Helper function to get color class with fallback
export function getEventColorClass(color: EventColor | string): string {
  return eventColorClasses[color as EventColor] || eventColorClasses.gray;
}

// Base card styling that all event components should use
export const eventCardBaseClasses = "rounded-lg border p-2 text-xs"; 