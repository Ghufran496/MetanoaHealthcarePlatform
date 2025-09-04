import React, { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Loader2, Eye, EyeOff } from "lucide-react"

export type ProfileDialogType = "name" | "email" | "password"

interface DynamicProfileDialogProps {
  type: ProfileDialogType
  currentValue: string
  onSave: (newValue: string, additionalData?: string) => Promise<void>
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function DynamicProfileDialog({
  type,
  currentValue,
  onSave,
  open,
  onOpenChange
}: DynamicProfileDialogProps) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Reset form when dialog opens/closes or type changes
  useEffect(() => {
    if (open) {
      setFormData({
        name: type === "name" ? currentValue : "",
        email: type === "email" ? currentValue : "",
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      })
      setErrors({})
      setShowPassword(false)
    }
  }, [open, type, currentValue])

  const getDialogTitle = () => {
    switch (type) {
      case "name": return "Change Name"
      case "email": return "Change Email"
      case "password": return "Change Password"
      default: return "Change Setting"
    }
  }

  const getDialogDescription = () => {
    switch (type) {
      case "name": return "Update your display name. This will be visible to other users."
      case "email": return "Update your email address. You'll need to verify the new email."
      case "password": return "Update your password to keep your account secure."
      default: return "Update your profile setting."
    }
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    switch (type) {
      case "name":
        if (!formData.name.trim()) {
          newErrors.name = "Name is required"
        } else if (formData.name.trim().length < 2) {
          newErrors.name = "Name must be at least 2 characters"
        } else if (formData.name.trim() === currentValue) {
          newErrors.name = "New name must be different from current name"
        }
        break

      case "email":
        if (!formData.email.trim()) {
          newErrors.email = "Email is required"
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
          newErrors.email = "Please enter a valid email address"
        } else if (formData.email.trim() === currentValue) {
          newErrors.email = "New email must be different from current email"
        }
        break

      case "password":
        if (!formData.currentPassword) {
          newErrors.currentPassword = "Current password is required"
        }
        if (!formData.newPassword) {
          newErrors.newPassword = "New password is required"
        } else if (formData.newPassword.length < 8) {
          newErrors.newPassword = "Password must be at least 8 characters"
        }
        if (!formData.confirmPassword) {
          newErrors.confirmPassword = "Please confirm your new password"
        } else if (formData.newPassword !== formData.confirmPassword) {
          newErrors.confirmPassword = "Passwords do not match"
        }
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return

    setLoading(true)
    try {
      switch (type) {
        case "name":
          await onSave(formData.name.trim())
          break
        case "email":
          await onSave(formData.email.trim())
          break
        case "password":
          await onSave(formData.newPassword, formData.currentPassword)
          break
      }
      onOpenChange(false)
    } catch (error) {
      console.error("Error saving:", error)
      // Error handling will be done by the parent component
    } finally {
      setLoading(false)
    }
  }

  const renderForm = () => {
    switch (type) {
      case "name":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">New Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your new name"
                disabled={loading}
              />
              {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
            </div>
          </div>
        )

      case "email":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">New Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Enter your new email"
                disabled={loading}
              />
              {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
            </div>
          </div>
        )

      case "password":
        return (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={formData.currentPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, currentPassword: e.target.value }))}
                placeholder="Enter your current password"
                disabled={loading}
              />
              {errors.currentPassword && <p className="text-sm text-red-600">{errors.currentPassword}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <div className="relative">
                <Input
                  id="newPassword"
                  type={showPassword ? "text" : "password"}
                  value={formData.newPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, newPassword: e.target.value }))}
                  placeholder="Enter your new password"
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {errors.newPassword && <p className="text-sm text-red-600">{errors.newPassword}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                placeholder="Confirm your new password"
                disabled={loading}
              />
              {errors.confirmPassword && <p className="text-sm text-red-600">{errors.confirmPassword}</p>}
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
              disabled={loading}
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
