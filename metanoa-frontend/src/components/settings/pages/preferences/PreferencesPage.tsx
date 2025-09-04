import React, { useState } from 'react'
import { useTranslation } from "react-i18next"
import { DynamicPreferencesDialog, PreferencesDialogType } from './DynamicPreferencesDialog'
import { SUPPORTED_LANGUAGES, SUPPORTED_TIMEZONES } from "@/constants/languages"

/**
 * Preferences Page Component
 * Main entry point for app preferences and settings
 * Styled to match the reference design exactly
 */
export function PreferencesPage() {
  const { i18n } = useTranslation()
  
  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogType, setDialogType] = useState<PreferencesDialogType>("language")
  
  // Get current values
  const getCurrentLanguage = () => {
    const currentLang = SUPPORTED_LANGUAGES.find(lang => lang.code === i18n.language)
    return currentLang?.label || "English"
  }
  
  const getCurrentLanguageCode = () => {
    return i18n.language || "en"
  }
  
  // TODO: Get actual timezone from user preferences/browser
  const [currentTimezone, setCurrentTimezone] = useState("America/Los_Angeles")
  
  const getCurrentTimezoneLabel = () => {
    const currentTz = SUPPORTED_TIMEZONES.find(tz => tz.value === currentTimezone)
    return currentTz?.label || "Pacific Standard Time (PST)"
  }

  const handleChangeLanguage = () => {
    setDialogType("language")
    setDialogOpen(true)
  }

  const handleChangeTimezone = () => {
    setDialogType("timezone")
    setDialogOpen(true)
  }

  const handleSave = async (newValue: string) => {
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      switch (dialogType) {
        case "language":
          await i18n.changeLanguage(newValue)
          console.log("Language updated to:", newValue)
          break
        case "timezone":
          setCurrentTimezone(newValue)
          console.log("Timezone updated to:", newValue)
          // TODO: Save to user preferences/API
          break
      }
    } catch (error) {
      console.error("Error updating preferences:", error)
      throw error // Re-throw to let dialog handle the error
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      {/* Language & Time Section */}
      <div className="space-y-6">
        <div className="space-y-0">
          <h2 className="text-base font-medium text-foreground mb-2 pb-2 border-b border-border">Language & Time</h2>
          
          {/* Language Section */}
          <div className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-foreground">Language</h3>
              <p className="text-sm text-muted-foreground">
                Change the language used in the user interface.
              </p>
            </div>
            <button
              onClick={handleChangeLanguage}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
            >
              {getCurrentLanguage()}
            </button>
          </div>

          {/* Timezone Section */}
          <div className="flex items-center justify-between py-4">
            <div className="space-y-1">
              <h3 className="text-sm font-medium text-foreground">Timezone</h3>
              <p className="text-sm text-muted-foreground">
                Current timezone setting.
              </p>
            </div>
            <button
              onClick={handleChangeTimezone}
              className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3"
            >
              {getCurrentTimezoneLabel()}
            </button>
          </div>
        </div>
      </div>
      
      {/* Dynamic Preferences Dialog */}
      <DynamicPreferencesDialog
        type={dialogType}
        currentValue={dialogType === "language" ? getCurrentLanguageCode() : currentTimezone}
        onSave={handleSave}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </div>
  )
}
