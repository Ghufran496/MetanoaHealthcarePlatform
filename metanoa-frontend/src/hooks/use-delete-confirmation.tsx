import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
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

interface UseDeleteConfirmationProps {
  onDelete: (id: string) => Promise<{ success: boolean; message?: string; error?: string }>;
  title?: string;
  description?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  successMessage?: string;
  errorMessage?: string;
  dialogType?: 'draft' | 'ongoing' | 'completed'; // Add dialog type to control Cancel/Close button text
}

/**
 * Reusable hook for delete confirmation dialogs
 * 
 * @example
 * // In ThreeDotsMenu
 * const { confirmDelete, DeleteConfirmationDialog } = useDeleteConfirmation({
 *   onDelete: handleDelete,
 *   title: "Delete Goal?",
 *   description: "This will permanently delete this goal."
 * });
 * 
 * // In bulk delete button
 * const { confirmDelete, DeleteConfirmationDialog } = useDeleteConfirmation({
 *   onDelete: handleBulkDelete,
 *   title: "Delete Selected Items?",
 *   description: "This will permanently delete all selected items."
 * });
 * 
 * // Usage
 * <Button onClick={() => confirmDelete(itemId)}>Delete</Button>
 * <DeleteConfirmationDialog />
 */
export const useDeleteConfirmation = ({
  onDelete,
  title,
  description,
  confirmButtonText,
  cancelButtonText,
  successMessage,
  errorMessage,
  dialogType = 'draft', // Default to 'draft' to show 'Cancel' by default
}: UseDeleteConfirmationProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const confirmDelete = (id: string) => {
    setItemToDelete(id);
    setIsOpen(true);
  };

  const handleConfirm = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (itemToDelete && onDelete) {
      try {
        const result = await onDelete(itemToDelete);
        if(result){
          if (result?.success) {
            toast.success(successMessage || t("delete.success", "Item deleted successfully"));
          } else {
            // If there's an API error message, show it
            const errorMsg = result?.message || result?.error;
            toast.error(
              errorMsg || errorMessage || t("delete.error", "Failed to delete item")
            );
          }
        } else {
          toast.success(successMessage || t("delete.success", "Item deleted successfully"));
        }
        
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 
          errorMessage || 
          t("delete.error", "Failed to delete item")
        );
      }
    }
    setIsOpen(false);
    setItemToDelete(null);
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsOpen(false);
    setItemToDelete(null);
  };

  const DeleteConfirmationDialog = () => (
    <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
      <AlertDialogContent className="w-[95vw] max-w-[400px]">
        <AlertDialogHeader className="text-left">
          <AlertDialogTitle className="text-left">
            {title || t("delete.confirmation.title", "Are you absolutely sure?")}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-left">
            {description || t("delete.confirmation.description", "This action cannot be undone. This will permanently delete the selected item and remove it from our servers.")}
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
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {confirmButtonText || t("delete.confirmation.confirm", "Delete")}
            </AlertDialogAction>
          </div>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return {
    confirmDelete,
    DeleteConfirmationDialog,
    isOpen,
  };
};