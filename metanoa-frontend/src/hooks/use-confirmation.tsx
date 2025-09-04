import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface UseConfirmationProps {
  onConfirm: (close: () => void) => void | Promise<void>;
  title?: string;
  description?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonVariant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  dialogType?: 'draft' | 'ongoing' | 'completed'; // Add dialog type to control Cancel/Close button text
}

/**
 * Reusable hook for confirmation dialogs (non-destructive actions)
 * 
 * @example
 * // Basic usage
 * const { confirm, ConfirmationDialog } = useConfirmation({
 *   onConfirm: handleGenerateReport,
 *   title: "Generate Report?",
 *   description: "This will generate an AI-powered assessment report."
 * });
 * 
 * // Usage
 * <Button onClick={() => confirm()}>Generate Report</Button>
 * <ConfirmationDialog />
 */
export const useConfirmation = ({
  onConfirm,
  title,
  description,
  confirmButtonText,
  cancelButtonText,
  confirmButtonVariant = 'default',
  dialogType = 'draft', // Default to 'draft' to show 'Cancel' by default
}: UseConfirmationProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const confirm = () => {
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
  };

  const handleConfirm = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    try {
      // Pass the close function to onConfirm so it can close the dialog when needed
      await onConfirm(close);
    } catch (error) {
      console.error('Confirmation action failed:', error);
      // Only close on error
      setIsOpen(false);
    }
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(false);
  };

  const ConfirmationDialog = () => (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent className="w-[95vw] max-w-[400px]">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle className="text-left">
            {title || t("confirmation.title", "Are you sure?")}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-left">
            {description || t("confirmation.description", "Please confirm this action.")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <div className="flex items-center gap-3 w-full justify-end">
            <AlertDialogCancel onClick={handleCancel}>
              {/* Use provided cancelButtonText, or show Cancel/Close based on dialogType */}
              {cancelButtonText || (dialogType === 'draft' ? t("common.cancel", "Cancel") : t("common.close", "Close"))}
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleConfirm}
              className={confirmButtonVariant === 'destructive' 
                ? 'bg-destructive text-white hover:bg-destructive/90'
                : confirmButtonVariant === 'outline'
                ? 'bg-primary text-white hover:bg-primary/90'
                : 'bg-primary text-white hover:bg-primary/90'
              }
            >
              {confirmButtonText || t("confirmation.confirm", "Confirm")}
            </AlertDialogAction>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return {
    confirm,
    close,
    ConfirmationDialog,
    isOpen,
  };
};
