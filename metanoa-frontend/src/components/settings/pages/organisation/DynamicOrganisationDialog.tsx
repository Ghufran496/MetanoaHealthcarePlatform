import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2 } from "lucide-react"

export type OrganisationDialogType = "companyName"

interface DynamicOrganisationDialogProps {
  type: OrganisationDialogType
  currentValue: string
  onSave: (newValue: string) => Promise<void>
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Dynamic Organisation Dialog Component
 * Handles company name changes with validation and loading states
 */
export function DynamicOrganisationDialog({
  type,
  currentValue,
  onSave,
  open,
  onOpenChange,
}: DynamicOrganisationDialogProps) {
  // Form state
  const [formData, setFormData] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Reset form when dialog opens or type changes
  useEffect(() => {
    if (open) {
      setFormData(currentValue || "")
      setError("")
    }
  }, [open, currentValue, type])

  const getDialogTitle = () => {
    switch (type) {
      case "companyName":
        return "Change Company Name"
      default:
        return "Change Organisation"
    }
  }

  const validateForm = () => {
    if (!formData.trim()) {
      setError("Company name is required")
      return false
    }
    if (formData.trim() === currentValue.trim()) {
      setError("New company name must be different from current name")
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
      await onSave(formData.trim())
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving:", error)
      setError("Failed to save changes. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const renderForm = () => {
    switch (type) {
      case "companyName":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name</Label>
              <Input
                id="companyName"
                type="text"
                value={formData}
                onChange={(e) => setFormData(e.target.value)}
                placeholder="Enter company name"
                disabled={loading}
                className="w-full"
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
            </div>
          </div>
        )
      default:
        return null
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
              {renderForm()}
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
              disabled={loading || !formData.trim() || formData.trim() === currentValue.trim()}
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
