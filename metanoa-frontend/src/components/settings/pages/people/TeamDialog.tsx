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
import { DepartmentSelection } from "@/components/ui/department-selection"
import { Loader2 } from "lucide-react"

export type TeamDialogMode = "add" | "edit"

export interface TeamMember {
  id: string
  name: string
  role: "Admin" | "Therapist" | "Coordinator" | "Assistant"
  access: string[]
}

interface TeamDialogProps {
  mode: TeamDialogMode
  member?: TeamMember | null
  onSave: (memberData: Omit<TeamMember, 'id'>) => Promise<void>
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ROLE_OPTIONS = [
  { value: "Admin", label: "Admin" },
  { value: "Therapist", label: "Therapist" },
  { value: "Coordinator", label: "Coordinator" },
  { value: "Assistant", label: "Assistant" },
] as const

/**
 * Team Dialog Component
 * Handles adding and editing team member information
 */
export function TeamDialog({
  mode,
  member,
  onSave,
  open,
  onOpenChange,
}: TeamDialogProps) {
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    role: "Therapist" as TeamMember["role"],
    access: [] as string[],
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState({
    name: "",
    role: "",
    access: "",
  })

  // Reset form when dialog opens or mode/member changes
  useEffect(() => {
    if (open) {
      if (mode === "edit" && member) {
        setFormData({
          name: member.name,
          role: member.role,
          access: member.access,
        })
      } else {
        setFormData({
          name: "",
          role: "Therapist",
          access: [],
        })
      }
      setErrors({ name: "", role: "", access: "" })
    }
  }, [open, mode, member])

  const getDialogTitle = () => {
    return mode === "add" ? "Add Team Member" : "Edit Team Member"
  }

  const validateForm = () => {
    const newErrors = {
      name: "",
      role: "",
      access: "",
    }

    // Validate name
    if (!formData.name.trim()) {
      newErrors.name = "Full name is required"
    }

    // Validate role
    if (!formData.role) {
      newErrors.role = "Role is required"
    }

    // Validate access (at least one department)
    if (formData.access.length === 0) {
      newErrors.access = "At least one department access is required"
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
        role: formData.role,
        access: formData.access,
      })
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving team member:", error)
      setErrors(prev => ({
        ...prev,
        name: "Failed to save team member. Please try again."
      }))
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof typeof formData, value: string | string[]) => {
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
              {/* Full Name */}
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Enter full name"
                  disabled={loading}
                  className="w-full"
                />
                {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
              </div>

              {/* Role */}
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <Select
                  value={formData.role}
                  onValueChange={(value: TeamMember["role"]) => handleInputChange("role", value)}
                  disabled={loading}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.role && <p className="text-sm text-red-600">{errors.role}</p>}
              </div>

              {/* Departments */}
              <div className="space-y-2">
                <Label htmlFor="access">Departments</Label>
                <DepartmentSelection
                  value={formData.access}
                  onValueChange={(value) => handleInputChange("access", value)}
                  placeholder="Select departments"
                  disabled={loading}
                />
                {errors.access && <p className="text-sm text-red-600">{errors.access}</p>}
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
              disabled={loading || !formData.name.trim() || formData.access.length === 0}
              onClick={handleSubmit}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {mode === "add" ? "Adding..." : "Saving..."}
                </>
              ) : (
                mode === "add" ? "Add Member" : "Save Changes"
              )}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
