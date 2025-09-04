"use client"

import { MoreHorizontal, Edit, Copy, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTranslation } from "react-i18next";
import { useDeleteConfirmation } from "@/hooks/use-delete-confirmation";

interface ThreeDotsMenuProps {
  onView?: (itemId: string) => void;
  onEdit?: (itemId: string) => void;
  onDuplicate?: (itemId: string) => void;
  onDelete?: (itemId: string) => void;
  itemId: string;
  item?: any; // For duplicate functionality
  showView?: boolean;
  showEdit?: boolean;
  showDuplicate?: boolean;
  showDelete?: boolean;
  className?: string; // For positioning flexibility
  deleteConfirmationTitle?: string;
  deleteConfirmationDescription?: string;
  deleteItemName?: string;
  isDestructive?: boolean; // Add this prop
  dialogType?: 'draft' | 'ongoing' | 'completed'; // Add dialog type to control Cancel/Close button text
}

export const ThreeDotsMenu = ({ 
  onView,
  onEdit,
  onDuplicate,
  onDelete,
  itemId,
  item,
  showView = false,
  showEdit = false,
  showDuplicate = false,
  showDelete = true,
  className = "flex items-start ml-2",
  deleteConfirmationTitle,
  deleteConfirmationDescription,
  deleteItemName,
  dialogType = 'draft', // Default to 'draft' to show 'Cancel' by default
}: ThreeDotsMenuProps) => {
  const { t } = useTranslation();

  const { confirmDelete, DeleteConfirmationDialog } = useDeleteConfirmation({
    onDelete: onDelete || (() => {}),
    title: deleteConfirmationTitle,
    description: deleteConfirmationDescription,
    dialogType: dialogType, // Pass the dialog type to control Cancel/Close button text
  });

  const handleButtonClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <>
      <div className={className} data-column-id="actions">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              className="h-8 w-8 p-0 flex-shrink-0"
              onClick={handleButtonClick}
            >
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {showView && onView && (
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onView(itemId); }}>
                <Eye className="mr-2 h-4 w-4" />
                {t("table.actions.view")}
              </DropdownMenuItem>
            )}
            {showEdit && onEdit && (
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onEdit(itemId); }}>
                <Edit className="mr-2 h-4 w-4" />
                {t("table.actions.edit")}
              </DropdownMenuItem>
            )}
            {showDuplicate && onDuplicate && item && (
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDuplicate(itemId); }}>
                <Copy className="mr-2 h-4 w-4" />
                {t("table.actions.duplicate")}
              </DropdownMenuItem>
            )}
            {showDelete && onDelete && (
              <DropdownMenuItem 
                onClick={(e) => { e.stopPropagation(); confirmDelete(itemId); }}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {t("table.actions.delete")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog />
    </>
  );
}; 