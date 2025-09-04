import { useState, useEffect } from 'react'
import { useParams, useSearchParams, useNavigate } from 'react-router-dom' // Add useSearchParams and useNavigate
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, Send } from 'lucide-react'
import { useForms, useFormSubmissions } from '@/editor/apiHooks'
import { useToast } from '@/editor/hooks/use-toast'
import { FormRenderer } from './FormRenderer'
import { SubmissionSuccess } from './SubmissionSuccess'
import PageHeader from '@/components/ui/page-header'

interface FormFieldData {
  value: any
  meta: {
    label: string
    type: string
  }
}

// Define proper submission interface
interface SubmissionData {
  id: string
  formId: string
  responseData: Record<string, any>
  submittedBy: string | null
  status: string
  createdAt: string
  updatedAt: string
}

interface PublicFormFillProps { }

export function PublicFormFill({ }: PublicFormFillProps) {
  const { formId, workspaceSlug, id: patientId } = useParams<{ formId: string; workspaceSlug?: string; id?: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const editSubmissionId = searchParams.get('edit')
  const isEditing = !!editSubmissionId

  const { getFormById } = useForms()
  const { submitForm, getSubmissionById, updateSubmission } = useFormSubmissions()
  const { toast } = useToast()

  const [form, setForm] = useState<any>(null)
  // const [existingSubmission, setExistingSubmission] = useState<SubmissionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [formData, setFormData] = useState<Record<string, FormFieldData>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [patientName, setPatientName] = useState<string>('Patient Profile')

  useEffect(() => {
    if (formId) {
      loadFormAndSubmission()
    }
  }, [formId, editSubmissionId])

  useEffect(() => {
    const fetchPatientData = async () => {
      if (patientId) {
        try {
          const token = localStorage.getItem('access_token');
          // Replace this with your actual patient API call
          const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/consultant/patient/${patientId}`, {
            headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
          })
          if (response.ok) {
            const patientData = await response.json()
            // Adjust based on your patient data structure
            setPatientName(patientData.data.name || 'Patient')
          }
        } catch (error) {
          console.error('Error fetching patient data:', error)
          // Keep default name on error
        }
      }
    }

    fetchPatientData()
  }, [patientId])

  const loadFormAndSubmission = async () => {
    if (!formId) return

    setLoading(true)
    try {
      // Load form details
      const formResult = await getFormById(formId)
      if (formResult.success && formResult.data) {
        setForm(formResult.data)
      } else {
        toast({
          title: "Form Not Found",
          description: "The requested form could not be found or is no longer available.",
          variant: "destructive",
        })
        return
      }

      // If editing, load existing submission
      if (isEditing && editSubmissionId) {
        const submissionResult = await getSubmissionById(editSubmissionId)

        if (submissionResult.success && submissionResult.data) {
          // setExistingSubmission(submissionResult.data as unknown as SubmissionData)

          // Pre-populate form data with existing submission
          const prefilledData: Record<string, FormFieldData> = {}

          // Use responseData instead of responses
          const responseData = (submissionResult.data as unknown as SubmissionData).responseData;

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
            });

            setFormData(prefilledData);
          }
        } else {
          toast({
            title: "Submission Not Found",
            description: "The submission you're trying to edit could not be found.",
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      console.error("Error loading form or submission:", error);
      toast({
        title: "Error Loading Data",
        description: "An error occurred while loading the form. Please try again.",
        variant: "destructive",
      })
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
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    if (!formId) {
      toast({
        title: "Error",
        description: "Form ID is missing.",
        variant: "destructive",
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
        // Include patient ID if available
        ...(patientId && { patientId: parseInt(patientId) })
      }

      console.log(submissionData)

      let result
      if (isEditing && editSubmissionId) {
        // Update existing submission
        result = await updateSubmission(editSubmissionId, submissionData)
      } else {
        // Create new submission
        result = await submitForm(submissionData)
      }

      if (result.success) {
        setSubmitted(true)
      } else {
        throw new Error(result.message || `Failed to ${isEditing ? 'update' : 'submit'} form`)
      }
    } catch (error) {
      console.error('Submission error:', error)
      toast({
        title: `${isEditing ? 'Update' : 'Submission'} Failed`,
        description: error instanceof Error ? error.message : `An error occurred while ${isEditing ? 'updating' : 'submitting'} the form. Please try again.`,
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }


  const toTitleCase = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading form...</p>
        </div>
      </div>
    )
  }

  if (!form) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Form Not Found</CardTitle>
            <CardDescription>
              The requested form could not be found or is no longer available.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  if (submitted) {
    return <SubmissionSuccess formName={form.name} isUpdate={isEditing} />
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Full-width header */}
      {isEditing && !patientId &&(
        <PageHeader
          crumbs={[
            { label: 'Dashboard', onClick: () => navigate('/dashboard') },
            ...(workspaceSlug ? [
              { label: 'Workspaces', onClick: () => navigate('/dashboard/workspaces') },
              { label: toTitleCase(workspaceSlug), onClick: () => navigate(`/dashboard/workspaces/${workspaceSlug}`) }
            ] : []),
            { label: form?.name || 'Form', onClick: () => navigate(workspaceSlug ? `/dashboard/workspaces/${workspaceSlug}/forms/${formId}/edit` : `/dashboard/forms/${formId}/edit`) },
            { label: 'Edit Submission' },
          ]}
          showSidebarTrigger={false}
        />
      )}

      {/* Patient header when patientId is set */}
    {patientId && (
      <PageHeader
        crumbs={[
          { label: 'Patients', onClick: () => navigate('/dashboard/patients') },
          { label: patientName, onClick: () => navigate(`/dashboard/patient/${patientId}`) },
          { label: form.name },
        ]}
        showSidebarTrigger={false}
      />
    )}

      {/* Main content container */}
      <div className="py-8 container mx-auto px-4 max-w-4xl">
        {/* Form Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {form.name}
          </h1>
          {form.description && (
            <p className="text-muted-foreground">{form.description}</p>
          )}
          {/* Removed edit mode helper text */}
        </div>

        {/* Form Content */}
        <Card>
          <CardContent className="p-6">
            <FormRenderer
              formDefinition={form.formDefinition}
              formData={formData}
              errors={errors}
              onChange={handleFieldChange}
            />

            {/* Submit Button */}
            <div className="mt-8 flex justify-end">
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
            </div>
          </CardContent>
        </Card>

        {/* Footer removed */}
      </div>
    </div>
  )
}
