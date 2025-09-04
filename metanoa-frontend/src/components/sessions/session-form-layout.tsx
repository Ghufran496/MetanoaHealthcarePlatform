import React from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";


interface SessionFormLayoutProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  submitButtonText: string;
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitDisabled?: boolean;
  fullScreen?: boolean; // New prop to control full screen behavior
  twoColumn?: boolean; // New prop to control 2-column layout
  badge?: React.ReactNode; // Optional badge to display next to title
  sessionStatus?: 'draft' | 'ongoing' | 'completed'; // Add status prop to control Cancel/Close button text
  children: React.ReactNode;
}

export function SessionFormLayout({ 
  open, 
  onOpenChange, 
  title, 
  submitButtonText, 
  onSubmit, 
  onCancel, 
  isSubmitDisabled = false,
  fullScreen = false, // Default to false to maintain existing behavior
  twoColumn = false, // Default to false to maintain existing behavior
  badge,
  sessionStatus = 'draft', // Default to 'draft' to show 'Cancel' by default
  children 
}: SessionFormLayoutProps) {
  const { t } = useTranslation();



  // Determine dialog content classes based on fullScreen prop
  const dialogContentClasses = fullScreen 
    ? "w-[100vw] h-[100vh] max-w-none max-h-none flex flex-col rounded-none" // Full screen with no rounded corners
    : "w-[95vw] max-w-[1000px] max-h-[85vh] sm:max-h-[90vh] flex flex-col"; // Original size

  // Determine content layout classes based on twoColumn prop
  const contentLayoutClasses = twoColumn 
    ? "grid grid-cols-1 md:grid-cols-[5fr_2fr] gap-6 min-w-0 md:items-start" // Use Tailwind for responsive 2-column layout
    : "space-y-4 sm:space-y-6"; // Single column layout

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={dialogContentClasses}>
        {/* Fixed Header */}
        <DialogHeader className={`flex-shrink-0 ${fullScreen ? 'px-4 sm:px-6 lg:px-8' : ''}`}>
          <div className="flex items-center gap-3">
            <DialogTitle className="text-lg sm:text-xl font-semibold text-left">
              {title}
            </DialogTitle>
            {badge && (
              <div className="flex-shrink-0">
                {badge}
              </div>
            )}
          </div>
        </DialogHeader>
        
        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar min-h-0">
          <div className={`${fullScreen ? 'px-4 sm:px-6 lg:px-8' : 'px-3 sm:px-4 lg:px-6'} ${contentLayoutClasses} [&>*]:min-w-0 [&>*]:overflow-wrap-break-word`}>
            {children}
          </div>
        </div>
        
        {/* Fixed Footer */}
        <DialogFooter className={`flex-shrink-0 ${fullScreen ? 'px-4 sm:px-6 lg:px-8' : ''}`}>
          <div className="flex items-center gap-3 w-full justify-end">
            <Button
              variant="ghost"
              onClick={onCancel}
              disabled={false}
            >
              {/* Show 'Cancel' for draft status, 'Close' for ongoing and completed status */}
              {sessionStatus === 'draft' ? t("common.cancel") : t("common.close")}
            </Button>
            <Button
              onClick={onSubmit}
              disabled={isSubmitDisabled}
            >
              {submitButtonText}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
} 