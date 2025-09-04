import React from 'react'
import { MultiSelection } from './multi-selection'
import { useDepartments } from '@/hooks/use-departments'
import { Loader2 } from 'lucide-react'

interface DepartmentSelectionProps {
  value?: string[]
  onValueChange: (departments: string[]) => void
  placeholder?: string
  disabled?: boolean
  maxSelections?: number
  showSearch?: boolean
  className?: string
}

/**
 * Department Selection Component
 * Reusable component for selecting departments with API integration
 */
export function DepartmentSelection({
  value = [],
  onValueChange,
  placeholder = "Select departments",
  disabled = false,
  maxSelections,
  showSearch = true,
  className
}: DepartmentSelectionProps) {
  const { departments, loading, error } = useDepartments()

  // Transform departments to MultiSelection format
  const departmentOptions = departments.map(dept => ({
    label: dept.name,
    value: dept.name
  }))

  // Handle value change with max selection limit
  const handleValueChange = (newValue: string[] | undefined) => {
    if (!newValue) {
      onValueChange([])
      return
    }

    if (maxSelections && newValue.length > maxSelections) {
      // Keep only the first maxSelections items
      onValueChange(newValue.slice(0, maxSelections))
      return
    }

    onValueChange(newValue)
  }

  // Show loading state
  if (loading) {
    return (
      <div className={`flex items-center justify-center h-10 px-3 border rounded-md bg-muted ${className}`}>
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
        <span className="text-sm text-muted-foreground">Loading departments...</span>
      </div>
    )
  }

  // Show error state (but still allow selection with fallback data)
  if (error) {
    console.warn('DepartmentSelection error:', error)
  }

  return (
    <div className={className}>
      <MultiSelection
        value={value}
        options={departmentOptions}
        onValueSelected={handleValueChange}
        isLoading={loading}
        placeholder={placeholder}
      />
      {error && (
        <p className="text-xs text-amber-600 mt-1">
          {error} - Using fallback department data
        </p>
      )}
    </div>
  )
}
