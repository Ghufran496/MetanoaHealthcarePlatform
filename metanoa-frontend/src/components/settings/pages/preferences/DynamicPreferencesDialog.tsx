import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { SUPPORTED_LANGUAGES, SUPPORTED_TIMEZONES } from "@/constants/languages"

export type PreferencesDialogType = "language" | "timezone"

interface DynamicPreferencesDialogProps {
  type: PreferencesDialogType
  currentValue: string
  onSave: (newValue: string) => Promise<void>
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DynamicPreferencesDialog({
  type,
  currentValue,
  onSave,
  open,
  onOpenChange
}: DynamicPreferencesDialogProps) {
  const [selectedValue, setSelectedValue] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Reset form when dialog opens/closes or type changes
  useEffect(() => {
    if (open) {
      setSelectedValue(currentValue)
      setError("")
    }
  }, [open, currentValue])

  const getDialogTitle = () => {
    switch (type) {
      case "language": return "Change Language"
      case "timezone": return "Change Timezone"
      default: return "Change Setting"
    }
  }

  const getOptions = () => {
    switch (type) {
      case "language":
        return SUPPORTED_LANGUAGES.map(lang => ({
          value: lang.code,
          label: lang.label
        }))
      case "timezone":
        return SUPPORTED_TIMEZONES.map(tz => ({
          value: tz.value,
          label: tz.label
        }))
      default:
        return []
    }
  }

  const getCurrentLabel = () => {
    const options = getOptions()
    const current = options.find(option => option.value === currentValue)
    return current?.label || currentValue
  }

  const validateForm = (): boolean => {
    if (!selectedValue) {
      setError("Please select an option")
      return false
    }
    if (selectedValue === currentValue) {
      setError(`New ${type} must be different from current ${type}`)
      return false
    }
    setError("")
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    try {
      await onSave(selectedValue)
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving:", error)
      setError("Failed to save changes. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const getPlaceholder = () => {
    switch (type) {
      case "language": return "Select language"
      case "timezone": return "Select timezone"
      default: return "Select option"
    }
  }

  const getLabel = () => {
    switch (type) {
      case "language": return "Language"
      case "timezone": return "Timezone"
      default: return "Option"
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[350px] max-w-[350px] flex flex-col">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-lg sm:text-xl font-semibold text-left">
            {getDialogTitle()}
          </DialogTitle>
        </DialogHeader>

        {/* Dynamic Content */}
        <div className="flex-1">
          <div className="space-y-4 sm:space-y-6 px-3 sm:px-4 lg:px-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={type}>{getLabel()}</Label>
                <Select value={selectedValue} onValueChange={setSelectedValue}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={getPlaceholder()} />
                  </SelectTrigger>
                  <SelectContent>
                    {getOptions().map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {error && <p className="text-sm text-red-600">{error}</p>}
              </div>

              {/* Show current selection for reference */}
              {currentValue && (
                <div className="text-sm text-muted-foreground">
                  Current: {getCurrentLabel()}
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Fixed Footer */}
        <DialogFooter className="flex-shrink-0 px-3 sm:px-4 lg:px-6 py-4">
          <div className="flex items-center gap-3 w-full justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={loading || !selectedValue || selectedValue === currentValue}
              onClick={handleSubmit}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
