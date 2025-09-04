import React, { useState } from 'react'
import { DynamicProfileDialog, ProfileDialogType } from './DynamicProfileDialog'

/**
 * Profile Page Component
 * Main entry point for profile settings
 * Styled to match the reference design exactly
 */
export function ProfilePage() {
  // TODO: Get actual user data from context/API
  const [currentName, setCurrentName] = useState("Sujith")
  const [currentEmail, setCurrentEmail] = useState("sujithpaul@gmail.com")
  
  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogType, setDialogType] = useState<ProfileDialogType>("name")

  const handleChangeName = () => {
    setDialogType("name")
    setDialogOpen(true)
  }

  const handleChangeEmail = () => {
    setDialogType("email")
    setDialogOpen(true)
  }

  const handleChangePassword = () => {
    setDialogType("password")
    setDialogOpen(true)
  }

  const handleSave = async (newValue: string, additionalData?: string) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      switch (dialogType) {
        case "name":
          setCurrentName(newValue)
          console.log("Name updated to:", newValue)
          break
        case "email":
          setCurrentEmail(newValue)
          console.log("Email updated to:", newValue)
          break
        case "password":
          console.log("Password updated. Current password:", additionalData, "New password:", newValue)
          break
      }
    } catch (error) {
      console.error("Error updating profile:", error)
      throw error // Re-throw to let dialog handle the error
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Account Section */}
      <div className="space-y-6">
        <div className="space-y-0">
          <h2 className="text-base font-medium text-foreground mb-2 pb-2 border-b border-border">Account</h2>
          
          {/* Name Section */}
          <div className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-foreground">Name</h3>
              <p className="text-sm text-muted-foreground">{currentName}</p>
            </div>
            <button
              onClick={handleChangeName}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
            >
              Change name
            </button>
          </div>
        </div>
        
        {/* Account Security Section */}
        <div className="space-y-0">
          <h2 className="text-base font-medium text-foreground mb-2 pb-2 border-b border-border">Account Security</h2>
          
          {/* Email Section */}
          <div className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-foreground">Email</h3>
              <p className="text-sm text-muted-foreground">{currentEmail}</p>
            </div>
            <button
              onClick={handleChangeEmail}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
            >
              Change email
            </button>
          </div>

          {/* Password Section */}
          <div className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-foreground">Password</h3>
              <p className="text-sm text-muted-foreground">
                Change your password to login to your account.
              </p>
            </div>
            <button
              onClick={handleChangePassword}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
            >
              Change password
            </button>
          </div>
        </div>
      </div>
      
      {/* Dynamic Profile Dialog */}
      <DynamicProfileDialog
        type={dialogType}
        currentValue={dialogType === "name" ? currentName : dialogType === "email" ? currentEmail : ""}
        onSave={handleSave}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  )
}
