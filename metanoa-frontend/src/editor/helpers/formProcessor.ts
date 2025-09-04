import { generateUUID } from './uuid';

/**
 * Interface for form content structure
 */
export interface FormContent {
  type: string;
  content?: FormContent[];
  attrs?: Record<string, any>;
  text?: string;
  id?: string;
}

/**
 * List of top-level form element types that should get unique IDs
 */
const TOP_LEVEL_FORM_ELEMENTS = [
  'heading',
  'paragraph',
  'bulletList',
  'orderedList',
  'taskList',
  'blockquote',
  'codeBlock',
  'horizontalRule',
  'table',
  'image',
  'video',
  'audio',
  'embed',
  // Form field types
  'labelElement',
  'unifiedAnswerField',
  'unifiedFormField',
  'datePicker'
];

/**
 * Recursively add unique IDs only to top-level form elements
 * @param content - The form content to process
 * @param isTopLevel - Whether this is a top-level element
 * @param isEditMode - Whether we're in edit mode (preserve existing IDs)
 * @returns The processed content with selective unique IDs
 */
export function addUniqueIdsToFormContent(content: FormContent, isTopLevel: boolean = true, isEditMode: boolean = false): FormContent {
  if (!content) return content;

  // Create a deep copy of the content to avoid mutation
  const processedContent: FormContent = {
    ...content,
    // Ensure attrs are properly copied if they exist
    ...(content.attrs && { attrs: { ...content.attrs } })
  };

  // Only add ID to top-level form elements
  if (isTopLevel && TOP_LEVEL_FORM_ELEMENTS.includes(content.type)) {
    let elementId: string;
    
    if (isEditMode) {
      // In edit mode: ALWAYS preserve existing IDs, only generate for elements that truly don't have one
      // Check for ID in multiple locations: top-level, attrs, or generate new
      elementId = content.id || content.attrs?.id || generateUUID();
    } else {
      // In create mode: ensure all elements have IDs
      elementId = content.id || content.attrs?.id || generateUUID();
    }
    
    // Set ID at top level for our processing
    processedContent.id = elementId;
    
    // ALWAYS set ID in attrs for TipTap extensions to serialize/deserialize
    if (!processedContent.attrs) {
      processedContent.attrs = {};
    }
    processedContent.attrs.id = elementId;
  }

  // If content has nested content array, process each item recursively
  // Mark nested items as not top-level unless they are also form elements
  if (content.content && Array.isArray(content.content)) {
    processedContent.content = content.content.map(item => {
      // For list items and similar containers, their children might be top-level elements
      const childIsTopLevel = ['listItem', 'taskItem', 'tableRow', 'tableCell'].includes(content.type)
        ? TOP_LEVEL_FORM_ELEMENTS.includes(item.type)
        : false;

      return addUniqueIdsToFormContent(item, childIsTopLevel, isEditMode);
    });
  }

  return processedContent;
}

/**
 * Process the entire form JSON structure to add unique IDs only to top-level elements
 * @param formJson - The complete form JSON structure
 * @param isEditMode - Whether we're in edit mode (preserve existing IDs)
 * @returns The processed form JSON with selective unique IDs
 */
export function processFormWithUniqueIds(formJson: any, isEditMode: boolean = false): any {
  if (!formJson || typeof formJson !== 'object') {
    return formJson;
  }

  // Handle the root document structure
  if (formJson.type === 'doc' && formJson.content) {
    return {
      ...formJson,
      // Don't add ID to the doc itself, only to its top-level content
      content: formJson.content.map((item: any) => addUniqueIdsToFormContent(item, true, isEditMode))
    };
  }

  // Handle other structures - treat as top-level
  return addUniqueIdsToFormContent(formJson, true, isEditMode);
}

/**
 * Validate form content structure
 * @param content - The form content to validate
 * @returns Boolean indicating if the structure is valid
 */
export function validateFormContent(content: any): boolean {
  if (!content || typeof content !== 'object') {
    return false;
  }

  // Check if it has required type field
  if (!content.type || typeof content.type !== 'string') {
    return false;
  }

  // If it has content, validate each item recursively
  if (content.content && Array.isArray(content.content)) {
    return content.content.every((item: any) => validateFormContent(item));
  }

  return true;
}

/**
 * Extract all IDs from form content for tracking purposes
 * @param content - The form content to extract IDs from
 * @returns Array of all unique IDs in the content
 */
export function extractFormContentIds(content: FormContent): string[] {
  const ids: string[] = [];

  if (content.id) {
    ids.push(content.id);
  }

  if (content.content && Array.isArray(content.content)) {
    content.content.forEach(item => {
      ids.push(...extractFormContentIds(item));
    });
  }

  return ids;
}

/**
 * Find a specific form element by ID
 * @param content - The form content to search in
 * @param targetId - The ID to search for
 * @returns The found element or null
 */
export function findFormElementById(content: FormContent, targetId: string): FormContent | null {
  if (content.id === targetId) {
    return content;
  }

  if (content.content && Array.isArray(content.content)) {
    for (const item of content.content) {
      const found = findFormElementById(item, targetId);
      if (found) {
        return found;
      }
    }
  }

  return null;
}

/**
 * Count elements that are missing IDs (newly added elements)
 * @param content - The form content to analyze
 * @returns Object with counts of total elements and missing IDs
 */
export function analyzeFormElementIds(content: FormContent): { totalElements: number; missingIds: number; newElements: FormContent[] } {
  const result = {
    totalElements: 0,
    missingIds: 0,
    newElements: [] as FormContent[]
  };

  function traverse(item: FormContent, isTopLevel: boolean = true) {
    if (isTopLevel && TOP_LEVEL_FORM_ELEMENTS.includes(item.type)) {
      result.totalElements++;
      if (!item.id) {
        result.missingIds++;
        result.newElements.push(item);
      }
    }

    if (item.content && Array.isArray(item.content)) {
      item.content.forEach(child => {
        const childIsTopLevel = ['listItem', 'taskItem', 'tableRow', 'tableCell'].includes(item.type)
          ? TOP_LEVEL_FORM_ELEMENTS.includes(child.type)
          : false;
        traverse(child, childIsTopLevel);
      });
    }
  }

  if (content.type === 'doc' && content.content) {
    content.content.forEach(item => traverse(item, true));
  } else {
    traverse(content, true);
  }

  return result;
}

/**
 * Intelligently merge new content with existing content, preserving IDs where possible
 * @param newContent - The new content from the editor (may be missing IDs)
 * @param existingContent - The existing content with IDs
 * @param isEditMode - Whether we're in edit mode
 * @returns Merged content with preserved IDs where possible
 */
/**
 * Enhanced merge function with strict position-based matching for shortAnswer fields
 */
export function mergeContentWithExistingIds(newContent: any, existingContent: any, isEditMode: boolean = false): any {
  if (!newContent || !isEditMode || !existingContent) {
    return processFormWithUniqueIds(newContent, isEditMode);
  }

  // For form fields in edit mode, ONLY preserve exact ID matches
  // Do NOT reassign IDs between fields - this breaks immutability
  const existingIds = new Set<string>();

  function collectExistingIds(content: FormContent[]) {
    content.forEach((item) => {
      if (TOP_LEVEL_FORM_ELEMENTS.includes(item.type)) {
        // Check for ID in multiple locations: top-level or in attrs
        const itemId = item.id || item.attrs?.id;
        if (itemId) {
          existingIds.add(itemId);
  
        }
      }

      if (item.content && Array.isArray(item.content)) {
        // Don't recurse for now, focus on top-level elements
      }
    });
  }

  // Collect all existing IDs
  if (existingContent.type === 'doc' && existingContent.content) {
    collectExistingIds(existingContent.content);
  }

  // Process new content with strict ID preservation only
  function processWithStrictIdPreservation(content: FormContent[]): FormContent[] {
    return content.map((item) => {
      const processedItem: FormContent = {
        ...item,
        ...(item.attrs && { attrs: { ...item.attrs } })
      };

      if (TOP_LEVEL_FORM_ELEMENTS.includes(item.type)) {
        // Check for ID in multiple locations: top-level or in attrs
        const itemId = item.id || item.attrs?.id;
        

        
        if (itemId) {
          // If it already has an ID, preserve it in both locations regardless of existingIds
          processedItem.id = itemId;
          // ALWAYS set ID in attrs for TipTap extensions to serialize/deserialize
          if (!processedItem.attrs) {
            processedItem.attrs = {};
          }
          processedItem.attrs.id = itemId;

        } else {
          // Generate new ID for new content or content without valid existing ID
          const newId = generateUUID();
          processedItem.id = newId;
          // ALWAYS set ID in attrs for TipTap extensions to serialize/deserialize
          if (!processedItem.attrs) {
            processedItem.attrs = {};
          }
          processedItem.attrs.id = newId;

        }
      }

      // Process nested content if needed
      if (item.content && Array.isArray(item.content)) {
        processedItem.content = item.content.map(nestedItem => ({ ...nestedItem }));
      }

      return processedItem;
    });
  }

  // Process the new content
  if (newContent.type === 'doc' && newContent.content) {
    return {
      ...newContent,
      content: processWithStrictIdPreservation(newContent.content)
    };
  } else {
    return processFormWithUniqueIds(newContent, isEditMode);
  }
}
