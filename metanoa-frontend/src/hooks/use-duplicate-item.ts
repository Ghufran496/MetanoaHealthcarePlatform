import { toast } from 'sonner';

export const useDuplicateItem = <T extends { id: string }>(
  onDuplicate: (duplicatedItem: T, originalIndex: number) => void,
  transformFn?: (original: T) => Partial<T>,
  successMessage?: string,
  errorMessage?: string
) => {
  const handleDuplicate = (originalItem: T, originalIndex: number) => {
    const baseDuplicate = {
      ...originalItem,
      id: `${originalItem.id}-${Date.now()}`,
    };
    
    // Add [Copy] prefix to title/header/name fields
    const copyPrefix = (item: any) => {
      const copyItem = { ...item };
      
      // Handle different possible title field names
      if (copyItem.title) {
        copyItem.title = `[Copy] ${copyItem.title}`;
      }
      if (copyItem.header) {
        copyItem.header = `[Copy] ${copyItem.header}`;
      }
      if (copyItem.name) {
        copyItem.name = `[Copy] ${copyItem.name}`;
      }
      
      return copyItem;
    };
    
    const copyWithPrefix = copyPrefix(baseDuplicate);
    
    const transformedDuplicate = {
      ...copyWithPrefix,
      ...transformFn?.(originalItem)
    };
    
    try {
      onDuplicate(transformedDuplicate, originalIndex);
      // Show success toast
      toast.success(successMessage || "Item duplicated successfully");
    } catch (error) {
      // Show error toast
      toast.error(errorMessage || "Failed to duplicate item");
    }
  };

  return { handleDuplicate };
}; 