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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Loader2 } from "lucide-react"

export type BranchDialogMode = "add" | "edit"

export interface Branch {
  id: string
  name: string
  location: string
  status: "Active" | "Inactive" | "Maintenance" | "Planning"
}

interface BranchDialogProps {
  mode: BranchDialogMode
  branch?: Branch | null
  onSave: (branchData: Omit<Branch, 'id'>) => Promise<void>
  open: boolean
  onOpenChange: (open: boolean) => void
}

const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Maintenance", label: "Maintenance" },
] as const

/**
 * Branch Dialog Component
 * Handles adding and editing branch information
 */
export function BranchDialog({
  mode,
  branch,
  onSave,
  open,
  onOpenChange,
}: BranchDialogProps) {
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    status: "Active" as Branch["status"],
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({
    name: "",
    location: "",
    status: "",
  })

  // Reset form when dialog opens or mode/branch changes
  useEffect(() => {
    if (open) {
      if (mode === "edit" && branch) {
        setFormData({
          name: branch.name,
          location: branch.location,
          status: branch.status,
        })
      } else {
        setFormData({
          name: "",
          location: "",
          status: "Active",
        })
      }
      setErrors({ name: "", location: "", status: "", employees: "" })
    }
  }, [open, mode, branch])

  const getDialogTitle = () => {
    return mode === "add" ? "Add Branch" : "Edit Branch"
  }

  const validateForm = () => {
    const newErrors = {
      name: "",
      location: "",
      status: "",
      employees: "",
    }

    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = "Branch name is required"
    }

    // Validate location
    if (!formData.location.trim()) {
      newErrors.location = "Location is required"
    }

    // Validate status
    if (!formData.status) {
      newErrors.status = "Status is required"
    }



    setErrors(newErrors)
    return !Object.values(newErrors).some(error => error !== "")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    try {
      await onSave({
        name: formData.name.trim(),
        location: formData.location.trim(),
        status: formData.status,
        employees: formData.employees,
      })
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving branch:", error)
      setErrors(prev => ({
        ...prev,
        name: "Failed to save branch. Please try again."
      }))
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof typeof formData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [field]: "" }))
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
              {/* Branch Name */}
              <div className="space-y-2">
                <Label htmlFor="branchName">Branch Name</Label>
                <Input
                  id="branchName"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter branch name"
                  disabled={loading}
                  className="w-full"
                />
                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
              </div>

              {/* Location */}
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange("location", e.target.value)}
                  placeholder="Enter location"
                  disabled={loading}
                  className="w-full"
                />
                {errors.location && <p className="text-sm text-red-600">{errors.location}</p>}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(value: Branch["status"]) => handleInputChange("status", value)}
                  disabled={loading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.status && <p className="text-sm text-red-600">{errors.status}</p>}
              </div>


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
              disabled={loading || !formData.name.trim() || !formData.location.trim()}
              onClick={handleSubmit}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {mode === "add" ? "Adding..." : "Saving..."}
                </>
              ) : (
                mode === "add" ? "Add Branch" : "Save Changes"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
