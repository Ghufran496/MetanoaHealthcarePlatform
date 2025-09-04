import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { CardDescription } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Loader2, Send } from 'lucide-react'
import { useForms, useFormSubmissions } from '@/editor/apiHooks'
import { FormRenderer } from '@/editor/components/Forms/FormRenderer'
import { toast } from 'sonner'
import { Skeleton } from '@/components/ui/skeleton'


interface FormFieldData {
  value: any
  meta: {
    label: string
    type: string
  }
}

interface FormSubmissionModalProps {
  isOpen: boolean
  onClose: () => void
  formId: string
  submissionId?: string // For editing existing submissions
  title?: string // Custom title for the modal
  additionalData?: Record<string, any> // Additional data to include in submission (e.g., clientId, departmentId)
  onSuccess?: (result: any) => void // Callback when submission is successful
}

export function FormSubmissionModal({ 
  isOpen, 
  onClose, 
  formId, 
  submissionId, 
  title,
  additionalData = {},
  onSuccess
}: FormSubmissionModalProps) {
  const { getFormById } = useForms()
  const { submitForm, getPatientSubmissionById, updatePatientSubmission } = useFormSubmissions()

  const [form, setForm] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState<Record<string, FormFieldData>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isEditing, setIsEditing] = useState(false)
  
  // Skeleton loading state management
  const [showSkeleton, setShowSkeleton] = useState(true)
  const [skeletonTimer, setSkeletonTimer] = useState<NodeJS.Timeout | null>(null)

  // Add state reset function
  const resetFormState = () => {
    setForm(null)
    setLoading(false)
    setSubmitting(false)
    setFormData({})
    setErrors({})
    setIsEditing(false)
    
    // Reset skeleton state
    setShowSkeleton(true)
    if (skeletonTimer) {
      clearTimeout(skeletonTimer)
      setSkeletonTimer(null)
    }
  }

  // Add immediate state reset when modal opens
  useEffect(() => {
    if (isOpen) {
      // IMMEDIATELY reset all form state to prevent showing old data
      resetFormState()
      
      // Start skeleton timer for minimum 500ms display
      const timer = setTimeout(() => {
        setShowSkeleton(false)
      }, 500)
      setSkeletonTimer(timer)
      
      // Then load form and submission data if formId is provided
      if (formId) {
        loadFormAndSubmission()
      }
    }
  }, [isOpen, formId])

  // Add state cleanup when modal closes
  useEffect(() => {
    if (!isOpen) {
      // Clean up state when modal closes
      resetFormState()
    }
  }, [isOpen])
  
  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (skeletonTimer) {
        clearTimeout(skeletonTimer)
      }
    }
  }, [skeletonTimer])

  // Load form and submission data when formId or submissionId changes
  useEffect(() => {
    if (isOpen && formId) {
      loadFormAndSubmission()
    }
  }, [formId, submissionId])

  const loadFormAndSubmission = async () => {
    if (!formId) return

    setLoading(true)
    try {
      // Load form details
      const formResult = await getFormById(formId)
      if (formResult.success && formResult.data) {
        setForm(formResult.data)
        
        // Hide skeleton only after form is loaded AND timer has completed
        if (!showSkeleton) {
          setShowSkeleton(false)
        }
      } else {
        toast.error("Form Not Found", {
          description: "The requested form could not be found or is no longer available.",
        })
        onClose()
        return
      }

      // If editing, load existing submission
      if (submissionId) {
        setIsEditing(true)
        const submissionResult = await getPatientSubmissionById(submissionId)

        if (submissionResult.success && submissionResult.data) {
          // Pre-populate form data with existing submission
          const prefilledData: Record<string, FormFieldData> = {}

          // Based on the API response structure: data.responseData
          const responseData = (submissionResult.data as any).responseData

          if (responseData) {
            Object.entries(responseData).forEach(([fieldId, fieldData]: [string, any]) => {
              if (fieldData && typeof fieldData === 'object' && fieldData.value !== undefined) {
                // New format with value and meta
                prefilledData[fieldId] = {
                  value: fieldData.value,
                  meta: fieldData.meta || { label: '', type: '' }
                }
              } else {
                // Handle old format
                prefilledData[fieldId] = {
                  value: fieldData,
                  meta: { label: '', type: '' }
                }
              }
            })

            setFormData(prefilledData)
          }
        } else {
          toast.error("Submission Not Found", {
            description: "The submission you're trying to edit could not be found.",
          })
        }
      } else {
        setIsEditing(false)
      }
    } catch (error) {
      console.error("Error loading form or submission:", error)
      toast.error("Error Loading Data", {
        description: "An error occurred while loading the form. Please try again.",
      })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleFieldChange = (fieldId: string, value: any, meta: { label: string; type: string }) => {
    setFormData(prev => ({
      ...prev,
      [fieldId]: {
        value,
        meta
      }
    }))

    // Clear error for this field if it exists
    if (errors[fieldId]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[fieldId]
        return newErrors
      })
    }
  }

  const getFormFields = () => {
    if (!form?.formDefinition?.content) return []

    const fields: any[] = []

    const extractFields = (content: any[]) => {
      content.forEach(element => {
        if (element.type && ['unifiedFormField', 'unifiedAnswerField', 'taskList'].includes(element.type)) {
          fields.push(element)
        }
        if (element.content) {
          extractFields(element.content)
        }
      })
    }

    extractFields(form.formDefinition.content)
    return fields
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    const formFields = getFormFields()

    formFields.forEach(field => {
      const fieldId = field.id
      const attrs = field.attrs || {}
      const isRequired = attrs.required
      const fieldData = formData[fieldId]

      if (isRequired) {
        if (!fieldData || !fieldData.value) {
          newErrors[fieldId] = `${attrs.label || 'This field'} is required`
        } else {
          // Handle unified form field types
          if (field.type === 'unifiedFormField') {
            const fieldType = attrs.type
            const normalizedType = fieldType?.replace('-', '') === 'multiSelect' ? 'multiSelect' :
              fieldType?.replace('-', '') === 'multipleChoice' ? 'multipleChoice' :
                fieldType

            // Check for empty arrays (checkboxes, multiSelect)
            if ((normalizedType === 'checkboxes' || normalizedType === 'multiSelect') && Array.isArray(fieldData.value) && fieldData.value.length === 0) {
              newErrors[fieldId] = `${attrs.label || 'This field'} is required`
            }
            // Check for empty strings (dropdown, multipleChoice)
            else if ((normalizedType === 'dropdown' || normalizedType === 'multipleChoice') && typeof fieldData.value === 'string' && fieldData.value.trim() === '') {
              newErrors[fieldId] = `${attrs.label || 'This field'} is required`
            }
          } else {
            // Handle unified answer field types
            // Check for empty strings
            if (typeof fieldData.value === 'string' && fieldData.value.trim() === '') {
              newErrors[fieldId] = `${attrs.label || 'This field'} is required`
            }
          }
        }
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Validation Error", {
        description: "Please fill in all required fields.",
      })
      return
    }

    if (!formId) {
      toast.error("Error", {
        description: "Form ID is missing.",
      })
      return
    }

    setSubmitting(true)

    try {
      // Transform formData to the expected response format
      const responseData: Record<string, any> = {}

      Object.entries(formData).forEach(([fieldId, fieldData]) => {
        responseData[fieldId] = {
          value: fieldData.value,
          meta: fieldData.meta
        }
      })

      const submissionData = {
        formId: formId,
        responses: responseData,
        submitterInfo: {
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
        },
        // Include additional data (e.g., clientId, departmentId)
        ...additionalData,
        // Map clientId to patientId for API compatibility
        ...(additionalData.clientId && { patientId: additionalData.clientId })
      }

      let result
      if (isEditing && submissionId) {
        // Update existing submission
        result = await updatePatientSubmission(submissionId, submissionData)
      } else {
        // Create new submission
        result = await submitForm(submissionData)
      }

      if (result.success) {
        toast.success("Success", {
          description: `Form ${isEditing ? 'updated' : 'submitted'} successfully!`,
        })
        
        // Call onSuccess callback if provided
        if (onSuccess) {
          onSuccess(result)
        }
        
        onClose()
      } else {
        throw new Error(result.message || `Failed to ${isEditing ? 'update' : 'submit'} form`)
      }
    } catch (error) {
      console.error('Submission error:', error)
      toast.error(`${isEditing ? 'Update' : 'Submission'} Failed`, {
        description: error instanceof Error ? error.message : `An error occurred while ${isEditing ? 'updating' : 'submitting'} the form. Please try again.`,
      })
    } finally {
      setSubmitting(false)
    }
  }

  const handleClose = () => {
    // Close the modal - state cleanup is handled by useEffect
    onClose()
  }

  const modalTitle = title || (loading ? 'Loading Form...' : (form?.name || 'Form'))
  const displayTitle = isEditing ? `${modalTitle} ` : modalTitle

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="w-[95vw] max-w-[1000px] h-[70vh] flex flex-col">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-lg sm:text-xl font-semibold text-left">
            {displayTitle}
          </DialogTitle>
          {form?.description && (
            <CardDescription className="text-left">{form.description}</CardDescription>
          )}
        </DialogHeader>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {showSkeleton ? (
            <div className="flex flex-col space-y-3 p-6 h-full">
              {/* First skeleton line - 75% width */}
              <Skeleton className="h-10 w-3/4 rounded-sm" />
              {/* Second skeleton line - 50% width */}
              <Skeleton className="h-10 w-1/2 rounded-sm" />
            </div>
          ) : form ? (
            <div className="p-6">
              <FormRenderer
                formDefinition={form.formDefinition}
                formData={formData}
                errors={errors}
                onChange={handleFieldChange}
              />
            </div>
          ) : (
            <div className="p-6 text-center py-8 text-muted-foreground">
              <p>No form content available</p>
            </div>
          )}
        </div>

        {/* Fixed Footer */}
        <DialogFooter className="flex-shrink-0">
          <div className="flex items-center gap-3 w-full justify-end">
            <Button
              variant="outline"
              onClick={handleClose}
              disabled={submitting}
            >
              Cancel
            </Button>
            {form && (
              <Button
                onClick={handleSubmit}
                disabled={submitting}
                className="gap-2 min-w-[120px]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isEditing ? 'Updating...' : 'Submitting...'}
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    {isEditing ? 'Update' : 'Submit'}
                  </>
                )}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
} 