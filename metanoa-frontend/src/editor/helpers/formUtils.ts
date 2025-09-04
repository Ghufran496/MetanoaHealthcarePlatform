/**
 * Utility functions for form operations
 */

/**
 * Generate a public form URL for sharing
 * @param formId - The form ID
 * @returns The complete public URL for the form
 */
export function generatePublicFormUrl(formId: string): string {
  const baseUrl = window.location.origin
  return `${baseUrl}/forms/${formId}/fill`
}

/**
 * Generate a form edit URL
 * @param workspaceSlug - Workspace slug
 * @param formId - Form ID
 * @returns The edit URL for the form
 */
export function generateFormEditUrl(workspaceSlug: string, formId: string): string {
  return `/dashboard/workspaces/${workspaceSlug}/forms/${formId}/edit`
}

/**
 * Generate a form submissions URL
 * @param workspaceSlug - Workspace slug
 * @param formId - Form ID
 * @returns The submissions URL for the form
 */
export function generateFormSubmissionsUrl(workspaceSlug: string, formId: string): string {
  return `/dashboard/workspaces/${workspaceSlug}/forms/${formId}/submissions`
}

/**
 * Generate a form assessment view URL
 * @param workspaceName - The workspace name (URL encoded)
 * @param formName - The form name (URL encoded)
 * @returns The assessment view URL for the form
 */
export function generateFormAssessmentUrl(workspaceName: string, formName: string): string {
  const encodedWorkspace = workspaceName.toLowerCase().replace(/\s+/g, '-')
  const encodedForm = formName.toLowerCase().replace(/\s+/g, '-')
  return `/dashboard/workspaces/${encodedWorkspace}/forms/${encodedForm}`
}

/**
 * Encode a name for URL usage
 * @param name - The name to encode
 * @returns URL-safe encoded name
 */
export function encodeNameForUrl(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-')
}

/**
 * Decode a name from URL
 * @param encodedName - The URL-encoded name
 * @returns Decoded name
 */
export function decodeNameFromUrl(encodedName: string): string {
  return encodedName.replace(/-/g, ' ')
}

/**
 * Validate if a form is ready for publishing
 * @param formContent - The form content to validate
 * @returns Object with validation result and message
 */
export function validateFormForPublishing(formContent: any): { isValid: boolean; message: string } {
  if (!formContent) {
    return { isValid: false, message: 'Form content is required' }
  }

  if (!formContent.type || formContent.type !== 'doc') {
    return { isValid: false, message: 'Invalid form structure' }
  }

  if (!formContent.content || !Array.isArray(formContent.content) || formContent.content.length === 0) {
    return { isValid: false, message: 'Form must have at least one element' }
  }

  return { isValid: true, message: 'Form is ready for publishing' }
}

/**
 * Extract form statistics from content
 * @param formContent - The form content to analyze
 * @returns Statistics about the form
 */
export function extractFormStatistics(formContent: any): {
  totalElements: number
  elementTypes: Record<string, number>
  hasInteractiveElements: boolean
} {
  const stats = {
    totalElements: 0,
    elementTypes: {} as Record<string, number>,
    hasInteractiveElements: false
  }

  if (!formContent?.content) return stats

  const countElements = (content: any[]) => {
    content.forEach(element => {
      if (element.type) {
        stats.totalElements++
        stats.elementTypes[element.type] = (stats.elementTypes[element.type] || 0) + 1
        
        // Check for interactive elements
        if (['taskList', 'input', 'select', 'textarea', 'checkbox', 'radio', 'shortAnswer', 'longAnswer', 'multipleChoice', 'checkboxes', 'dropdown', 'multiSelect'].includes(element.type)) {
          stats.hasInteractiveElements = true
        }
      }
      
      if (element.content && Array.isArray(element.content)) {
        countElements(element.content)
      }
    })
  }

  countElements(formContent.content)
  return stats
}
